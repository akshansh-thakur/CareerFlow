package opportunities

import (
	"context"
	"errors"
	"net/http"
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

const opportunityColumns = `
	id::text,
	created_by::text,
	company_name,
	job_title,
	description,
	COALESCE(location, ''),
	job_type,
	work_mode,
	salary_min,
	salary_max,
	min_cgpa,
	eligible_branches,
	eligible_passing_years,
	required_skills,
	application_deadline,
	status,
	created_at,
	updated_at
`

func scanOpportunity(row pgx.Row) (Opportunity, error) {
	var o Opportunity

	err := row.Scan(
		&o.ID,
		&o.CreatedBy,
		&o.CompanyName,
		&o.JobTitle,
		&o.Description,
		&o.Location,
		&o.JobType,
		&o.WorkMode,
		&o.SalaryMin,
		&o.SalaryMax,
		&o.MinCGPA,
		&o.EligibleBranches,
		&o.EligiblePassingYears,
		&o.RequiredSkills,
		&o.ApplicationDeadline,
		&o.Status,
		&o.CreatedAt,
		&o.UpdatedAt,
	)

	return o, err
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

func isManager(role string) bool {
	return role == "tpo" || role == "admin"
}

func canManage(o Opportunity, userID, role string) bool {
	return isManager(role) ||
		(role == "recruiter" && o.CreatedBy == userID)
}

func validInput(input OpportunityInput) bool {
	if input.SalaryMin != nil && *input.SalaryMin < 0 {
		return false
	}

	if input.SalaryMax != nil && *input.SalaryMax < 0 {
		return false
	}

	if input.SalaryMin != nil &&
		input.SalaryMax != nil &&
		*input.SalaryMax < *input.SalaryMin {
		return false
	}

	if input.MinCGPA != nil &&
		(*input.MinCGPA < 0 || *input.MinCGPA > 10) {
		return false
	}

	if input.ApplicationDeadline.IsZero() {
		return false
	}

	return true
}

// POST /api/v1/opportunities
func (h *Handler) Create(c *gin.Context) {
	userID, _, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthenticated.",
		})
		return
	}

	var input OpportunityInput

	if err := c.ShouldBindJSON(&input); err != nil ||
		!validInput(input) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid opportunity details.",
		})
		return
	}

	ctx, cancel := context.WithTimeout(
		c.Request.Context(),
		5*time.Second,
	)
	defer cancel()

	query := `
		INSERT INTO job_opportunities (
			created_by,
			company_name,
			job_title,
			description,
			location,
			job_type,
			work_mode,
			salary_min,
			salary_max,
			min_cgpa,
			eligible_branches,
			eligible_passing_years,
			required_skills,
			application_deadline
		)
		VALUES (
			$1, $2, $3, $4,
			NULLIF($5, ''),
			$6, $7, $8, $9,
			$10, $11, $12, $13, $14
		)
		RETURNING ` + opportunityColumns

	o, err := scanOpportunity(h.db.QueryRow(
		ctx,
		query,
		userID,
		input.CompanyName,
		input.JobTitle,
		input.Description,
		input.Location,
		input.JobType,
		input.WorkMode,
		input.SalaryMin,
		input.SalaryMax,
		input.MinCGPA,
		input.EligibleBranches,
		input.EligiblePassingYears,
		input.RequiredSkills,
		input.ApplicationDeadline,
	))

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not create opportunity.",
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":     "Opportunity created successfully.",
		"opportunity": o,
	})
}

// GET /api/v1/opportunities
func (h *Handler) List(c *gin.Context) {
	userID, role, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthenticated.",
		})
		return
	}

	ctx, cancel := context.WithTimeout(
		c.Request.Context(),
		5*time.Second,
	)
	defer cancel()

	query := `SELECT ` + opportunityColumns + `
		FROM job_opportunities`

	var args []any

	switch role {
	case "student":
		query += `
			WHERE status = 'open'
			AND application_deadline >= CURRENT_DATE`

	case "recruiter":
		query += `
			WHERE created_by = $1
			OR status = 'open'`
		args = append(args, userID)

	case "tpo", "admin":
		// TPO and Admin can see all opportunities.
	}

	query += ` ORDER BY created_at DESC LIMIT 200`

	rows, err := h.db.Query(ctx, query, args...)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not fetch opportunities.",
		})
		return
	}
	defer rows.Close()

	result := make([]Opportunity, 0)

	for rows.Next() {
		o, err := scanOpportunity(rows)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Could not read opportunities.",
			})
			return
		}

		result = append(result, o)
	}

	if err := rows.Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not read opportunities.",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"opportunities": result,
	})
}

// GET /api/v1/opportunities/:id
func (h *Handler) Get(c *gin.Context) {
	userID, role, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthenticated.",
		})
		return
	}

	ctx, cancel := context.WithTimeout(
		c.Request.Context(),
		5*time.Second,
	)
	defer cancel()

	o, err := scanOpportunity(h.db.QueryRow(
		ctx,
		`SELECT `+opportunityColumns+`
		 FROM job_opportunities
		 WHERE id = $1`,
		c.Param("id"),
	))

	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Opportunity not found.",
		})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not fetch opportunity.",
		})
		return
	}

	if role == "student" {
		var eligible bool

		err := h.db.QueryRow(
			ctx,
			`SELECT status = 'open'
				AND application_deadline >= CURRENT_DATE
			 FROM job_opportunities
			 WHERE id = $1`,
			c.Param("id"),
		).Scan(&eligible)

		if err != nil || !eligible {
			c.JSON(http.StatusNotFound, gin.H{
				"error": "Opportunity not found.",
			})
			return
		}
	}

	if role == "recruiter" &&
		!canManage(o, userID, role) &&
		o.Status != "open" {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Opportunity not found.",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"opportunity": o,
	})
}

// PUT /api/v1/opportunities/:id
func (h *Handler) Update(c *gin.Context) {
	userID, role, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthenticated.",
		})
		return
	}

	var input OpportunityInput

	if err := c.ShouldBindJSON(&input); err != nil ||
		!validInput(input) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid opportunity details.",
		})
		return
	}

	ctx, cancel := context.WithTimeout(
		c.Request.Context(),
		5*time.Second,
	)
	defer cancel()

	query := `
		UPDATE job_opportunities
		SET
			company_name = $1,
			job_title = $2,
			description = $3,
			location = NULLIF($4, ''),
			job_type = $5,
			work_mode = $6,
			salary_min = $7,
			salary_max = $8,
			min_cgpa = $9,
			eligible_branches = $10,
			eligible_passing_years = $11,
			required_skills = $12,
			application_deadline = $13,
			updated_at = NOW()
		WHERE id = $14
		AND (
			created_by = $15
			OR $16 IN ('tpo', 'admin')
		)
		RETURNING ` + opportunityColumns

	o, err := scanOpportunity(h.db.QueryRow(
		ctx,
		query,
		input.CompanyName,
		input.JobTitle,
		input.Description,
		input.Location,
		input.JobType,
		input.WorkMode,
		input.SalaryMin,
		input.SalaryMax,
		input.MinCGPA,
		input.EligibleBranches,
		input.EligiblePassingYears,
		input.RequiredSkills,
		input.ApplicationDeadline,
		c.Param("id"),
		userID,
		role,
	))

	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Opportunity not found or you cannot manage it.",
		})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not update opportunity.",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":     "Opportunity updated successfully.",
		"opportunity": o,
	})
}

// PATCH /api/v1/opportunities/:id/status
func (h *Handler) UpdateStatus(c *gin.Context) {
	userID, role, ok := getUser(c)
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{
			"error": "Unauthenticated.",
		})
		return
	}

	var input StatusInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Status must be draft, open or closed.",
		})
		return
	}

	ctx, cancel := context.WithTimeout(
		c.Request.Context(),
		5*time.Second,
	)
	defer cancel()

	o, err := scanOpportunity(h.db.QueryRow(
		ctx,
		`UPDATE job_opportunities
		 SET
			status = $1,
			updated_at = NOW()
		 WHERE id = $2
		 AND (
			created_by = $3
			OR $4 IN ('tpo', 'admin')
		 )
		 RETURNING `+opportunityColumns,
		input.Status,
		c.Param("id"),
		userID,
		role,
	))

	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Opportunity not found or you cannot manage it.",
		})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not update opportunity status.",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":     "Opportunity status updated.",
		"opportunity": o,
	})
}
