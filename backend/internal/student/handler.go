package student

import (
	"context"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Handler struct {
	db *pgxpool.Pool
}

func NewHandler(db *pgxpool.Pool) *Handler {
	return &Handler{db: db}
}

func (h *Handler) SaveProfile(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthenticated."})
		return
	}

	var input ProfileInput

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid student profile data.",
		})
		return
	}

	if input.Semester != nil && (*input.Semester < 1 || *input.Semester > 12) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Semester must be between 1 and 12.",
		})
		return
	}

	if input.CGPA != nil && (*input.CGPA < 0 || *input.CGPA > 10) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "CGPA must be between 0 and 10.",
		})
		return
	}

	if input.PassingYear != nil && (*input.PassingYear < 2000 || *input.PassingYear > 2100) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid passing year.",
		})
		return
	}

	if input.Skills == nil {
		input.Skills = []string{}
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	query := `
		INSERT INTO student_profiles (
			user_id,
			enrollment_number,
			branch,
			semester,
			cgpa,
			passing_year,
			phone,
			skills,
			github_url,
			linkedin_url,
			resume_url
		)
		VALUES (
			$1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
		)
		ON CONFLICT (user_id)
		DO UPDATE SET
			enrollment_number = EXCLUDED.enrollment_number,
			branch = EXCLUDED.branch,
			semester = EXCLUDED.semester,
			cgpa = EXCLUDED.cgpa,
			passing_year = EXCLUDED.passing_year,
			phone = EXCLUDED.phone,
			skills = EXCLUDED.skills,
			github_url = EXCLUDED.github_url,
			linkedin_url = EXCLUDED.linkedin_url,
			resume_url = EXCLUDED.resume_url,
			updated_at = NOW()
		RETURNING id::text, user_id::text, enrollment_number,
			branch, semester, cgpa, passing_year, phone,
			skills, github_url, linkedin_url, resume_url,
			created_at, updated_at
	`

	var profile StudentProfile

	err := h.db.QueryRow(
		ctx,
		query,
		userID,
		input.EnrollmentNumber,
		input.Branch,
		input.Semester,
		input.CGPA,
		input.PassingYear,
		input.Phone,
		input.Skills,
		input.GitHubURL,
		input.LinkedInURL,
		input.ResumeURL,
	).Scan(
		&profile.ID,
		&profile.UserID,
		&profile.EnrollmentNumber,
		&profile.Branch,
		&profile.Semester,
		&profile.CGPA,
		&profile.PassingYear,
		&profile.Phone,
		&profile.Skills,
		&profile.GitHubURL,
		&profile.LinkedInURL,
		&profile.ResumeURL,
		&profile.CreatedAt,
		&profile.UpdatedAt,
	)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not save student profile.",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Student profile saved successfully.",
		"profile": profile,
	})
}

func (h *Handler) GetMyProfile(c *gin.Context) {
	userID, _ := c.Get("user_id")

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	profile, err := h.getProfile(ctx, userID.(string))

	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Student profile not found.",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{"profile": profile})
}

func (h *Handler) getProfile(ctx context.Context, userID string) (StudentProfile, error) {
	var p StudentProfile

	query := `
		SELECT
			sp.id::text,
			u.id::text,
			u.full_name,
			u.email,
			COALESCE(sp.enrollment_number, ''),
			COALESCE(sp.branch, ''),
			sp.semester,
			sp.cgpa,
			sp.passing_year,
			COALESCE(sp.phone, ''),
			sp.skills,
			COALESCE(sp.github_url, ''),
			COALESCE(sp.linkedin_url, ''),
			COALESCE(sp.resume_url, ''),
			sp.created_at,
			sp.updated_at
		FROM student_profiles sp
		JOIN users u ON u.id = sp.user_id
		WHERE sp.user_id = $1
		AND u.role = 'student'
		AND u.is_active = TRUE
	`

	err := h.db.QueryRow(ctx, query, userID).Scan(
		&p.ID,
		&p.UserID,
		&p.FullName,
		&p.Email,
		&p.EnrollmentNumber,
		&p.Branch,
		&p.Semester,
		&p.CGPA,
		&p.PassingYear,
		&p.Phone,
		&p.Skills,
		&p.GitHubURL,
		&p.LinkedInURL,
		&p.ResumeURL,
		&p.CreatedAt,
		&p.UpdatedAt,
	)

	return p, err
}

func (h *Handler) ListStudents(c *gin.Context) {
	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	query := `
		SELECT
			sp.id::text,
			u.id::text,
			u.full_name,
			u.email,
			COALESCE(sp.enrollment_number, ''),
			COALESCE(sp.branch, ''),
			sp.semester,
			sp.cgpa,
			sp.passing_year,
			COALESCE(sp.phone, ''),
			COALESCE(sp.skills, ARRAY[]::TEXT[]),
			COALESCE(sp.github_url, ''),
			COALESCE(sp.linkedin_url, ''),
			COALESCE(sp.resume_url, ''),
			COALESCE(sp.created_at, u.created_at),
			COALESCE(sp.updated_at, u.updated_at)
		FROM users u
		LEFT JOIN student_profiles sp ON sp.user_id = u.id
		WHERE u.role = 'student'
		AND u.is_active = TRUE
		ORDER BY u.created_at DESC
		LIMIT 200
	`

	rows, err := h.db.Query(ctx, query)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not retrieve students.",
		})
		return
	}
	defer rows.Close()

	students := make([]StudentProfile, 0)

	for rows.Next() {
		var p StudentProfile

		if err := rows.Scan(
			&p.ID,
			&p.UserID,
			&p.FullName,
			&p.Email,
			&p.EnrollmentNumber,
			&p.Branch,
			&p.Semester,
			&p.CGPA,
			&p.PassingYear,
			&p.Phone,
			&p.Skills,
			&p.GitHubURL,
			&p.LinkedInURL,
			&p.ResumeURL,
			&p.CreatedAt,
			&p.UpdatedAt,
		); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Could not read student records.",
			})
			return
		}

		students = append(students, p)
	}

	if err := rows.Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Could not read student records.",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"students": students,
		"count":    len(students),
	})
}

func (h *Handler) GetStudent(c *gin.Context) {
	userID := c.Param("id")

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	profile, err := h.getProfile(ctx, userID)

	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Student profile not found.",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{"profile": profile})
}
