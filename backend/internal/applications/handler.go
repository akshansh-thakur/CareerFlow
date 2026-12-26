package applications

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Handler struct {
	db *pgxpool.Pool
}

func NewHandler(db *pgxpool.Pool) *Handler {
	return &Handler{db: db}
}

func getUser(c *gin.Context) (string, string, bool) {
	id, idOK := c.Get("user_id")
	role, roleOK := c.Get("user_role")

	if !idOK || !roleOK {
		return "", "", false
	}

	userID, ok1 := id.(string)
	userRole, ok2 := role.(string)

	return userID, userRole, ok1 && ok2
}

// POST /api/v1/opportunities/:id/applications
func (h *Handler) Apply(c *gin.Context) {
	userID, role, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthenticated."})
		return
	}

	if role != "student" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Only students can apply."})
		return
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 8*time.Second)
	defer cancel()

	tx, err := h.db.Begin(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not start application."})
		return
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var opportunityID string
	var status string
	var deadline time.Time
	var minCGPA *float64
	var branches []string
	var passingYears []int

	err = tx.QueryRow(ctx, `
		SELECT id::text, status, application_deadline,
		       min_cgpa, eligible_branches, eligible_passing_years
		FROM job_opportunities
		WHERE id = $1
		FOR SHARE
	`, c.Param("id")).Scan(
		&opportunityID, &status, &deadline,
		&minCGPA, &branches, &passingYears,
	)

	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Opportunity not found."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not check opportunity."})
		return
	}

	if status != "open" || deadline.Before(time.Now()) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "This opportunity is no longer accepting applications."})
		return
	}

	var studentCGPA *float64
	var branch string
	var passingYear *int

	err = tx.QueryRow(ctx, `
		SELECT cgpa, COALESCE(branch, ''), passing_year
		FROM student_profiles
		WHERE user_id = $1
	`, userID).Scan(&studentCGPA, &branch, &passingYear)

	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Complete your student profile before applying."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not verify student profile."})
		return
	}

	if minCGPA != nil && (studentCGPA == nil || *studentCGPA < *minCGPA) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Your CGPA does not meet the eligibility requirement."})
		return
	}

	if len(branches) > 0 {
		matched := false
		for _, eligibleBranch := range branches {
			if strings.EqualFold(strings.TrimSpace(branch), strings.TrimSpace(eligibleBranch)) {
				matched = true
				break
			}
		}
		if !matched {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Your branch is not eligible for this opportunity."})
			return
		}
	}

	if len(passingYears) > 0 {
		matched := false
		if passingYear != nil {
			for _, year := range passingYears {
				if *passingYear == year {
					matched = true
					break
				}
			}
		}
		if !matched {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Your passing year is not eligible for this opportunity."})
			return
		}
	}

	var applicationID string

	err = tx.QueryRow(ctx, `
		INSERT INTO job_applications (opportunity_id, student_id)
		VALUES ($1, $2)
		ON CONFLICT (opportunity_id, student_id) DO NOTHING
		RETURNING id::text
	`, opportunityID, userID).Scan(&applicationID)

	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusConflict, gin.H{"error": "You have already applied for this opportunity."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not submit application."})
		return
	}

	if err := tx.Commit(ctx); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not submit application."})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Application submitted successfully.",
		"application_id": applicationID,
	})
}

// GET /api/v1/applications/me
func (h *Handler) MyApplications(c *gin.Context) {
	userID, _, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthenticated."})
		return
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	rows, err := h.db.Query(ctx, `
		SELECT a.id::text, a.opportunity_id::text, a.student_id::text,
		       u.full_name, u.email, o.company_name, o.job_title,
		       a.status, a.applied_at, a.updated_at
		FROM job_applications a
		JOIN users u ON u.id = a.student_id
		JOIN job_opportunities o ON o.id = a.opportunity_id
		WHERE a.student_id = $1
		ORDER BY a.applied_at DESC
	`, userID)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not fetch applications."})
		return
	}
	defer rows.Close()

	result := make([]Application, 0)

	for rows.Next() {
		var a Application
		if err := rows.Scan(
			&a.ID, &a.OpportunityID, &a.StudentID,
			&a.StudentName, &a.StudentEmail, &a.CompanyName,
			&a.JobTitle, &a.Status, &a.AppliedAt, &a.UpdatedAt,
		); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read applications."})
			return
		}
		result = append(result, a)
	}

	if err := rows.Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read applications."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"applications": result})
}

// GET /api/v1/opportunities/:id/applications
func (h *Handler) ListApplicants(c *gin.Context) {
	userID, role, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthenticated."})
		return
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	var ownerID string
	err := h.db.QueryRow(ctx, `
		SELECT created_by::text
		FROM job_opportunities
		WHERE id = $1
	`, c.Param("id")).Scan(&ownerID)

	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Opportunity not found."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not verify opportunity."})
		return
	}

	if role != "tpo" && role != "admin" && !(role == "recruiter" && ownerID == userID) {
		c.JSON(http.StatusForbidden, gin.H{"error": "You cannot view these applicants."})
		return
	}

	rows, err := h.db.Query(ctx, `
		SELECT a.id::text, a.opportunity_id::text, a.student_id::text,
		       u.full_name, u.email, o.company_name, o.job_title,
		       a.status, a.applied_at, a.updated_at
		FROM job_applications a
		JOIN users u ON u.id = a.student_id
		JOIN job_opportunities o ON o.id = a.opportunity_id
		WHERE a.opportunity_id = $1
		ORDER BY a.applied_at DESC
	`, c.Param("id"))

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not fetch applicants."})
		return
	}
	defer rows.Close()

	result := make([]Application, 0)

	for rows.Next() {
		var a Application
		if err := rows.Scan(
			&a.ID, &a.OpportunityID, &a.StudentID,
			&a.StudentName, &a.StudentEmail, &a.CompanyName,
			&a.JobTitle, &a.Status, &a.AppliedAt, &a.UpdatedAt,
		); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read applicants."})
			return
		}
		result = append(result, a)
	}

	if err := rows.Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read applicants."})
		return
	}

	c.JSON(http.StatusOK, gin.H{"applications": result})
}

// PATCH /api/v1/applications/:id/status
func (h *Handler) UpdateStatus(c *gin.Context) {
	userID, role, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthenticated."})
		return
	}

	if role != "recruiter" && role != "tpo" && role != "admin" {
		c.JSON(http.StatusForbidden, gin.H{"error": "You cannot update application status."})
		return
	}

	var input StatusInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Status must be shortlisted, rejected or selected."})
		return
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	var ownerID string
	err := h.db.QueryRow(ctx, `
		SELECT o.created_by::text
		FROM job_applications a
		JOIN job_opportunities o ON o.id = a.opportunity_id
		WHERE a.id = $1
	`, c.Param("id")).Scan(&ownerID)

	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{"error": "Application not found."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not verify application."})
		return
	}

	if role == "recruiter" && ownerID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You cannot manage this application."})
		return
	}

	var a Application
	err = h.db.QueryRow(ctx, `
		UPDATE job_applications a
		SET status = $1, updated_at = NOW()
		FROM users u, job_opportunities o
		WHERE a.id = $2
		  AND u.id = a.student_id
		  AND o.id = a.opportunity_id
		RETURNING a.id::text, a.opportunity_id::text, a.student_id::text,
		          u.full_name, u.email, o.company_name, o.job_title,
		          a.status, a.applied_at, a.updated_at
	`, input.Status, c.Param("id")).Scan(
		&a.ID, &a.OpportunityID, &a.StudentID,
		&a.StudentName, &a.StudentEmail, &a.CompanyName,
		&a.JobTitle, &a.Status, &a.AppliedAt, &a.UpdatedAt,
	)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update application status."})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Application status updated.",
		"application": a,
	})
}