package admin

import (
	"context"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Handler struct{ db *pgxpool.Pool }

func NewHandler(db *pgxpool.Pool) *Handler { return &Handler{db: db} }

type userRow struct {
	ID        string    `json:"id"`
	FullName  string    `json:"full_name"`
	Email     string    `json:"email"`
	Role      string    `json:"role"`
	IsActive  bool      `json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
}

func (h *Handler) ListUsers(c *gin.Context) {
	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	rows, err := h.db.Query(ctx, `
		SELECT id::text, full_name, email, role, is_active, created_at
		FROM users
		ORDER BY created_at DESC
		LIMIT 200
	`)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not retrieve users."})
		return
	}
	defer rows.Close()

	users := make([]userRow, 0)
	for rows.Next() {
		var u userRow
		if err := rows.Scan(&u.ID, &u.FullName, &u.Email, &u.Role, &u.IsActive, &u.CreatedAt); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read users."})
			return
		}
		users = append(users, u)
	}
	if rows.Err() != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not read users."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"users": users, "count": len(users)})
}

type roleInput struct {
	Role string `json:"role" binding:"required"`
}

func (h *Handler) UpdateRole(c *gin.Context) {
	targetID := c.Param("id")
	actorID, _ := c.Get("user_id")
	if targetID == actorID {
		c.JSON(http.StatusBadRequest, gin.H{"error": "You cannot change your own role."})
		return
	}

	var input roleInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "A valid role is required."})
		return
	}
	role := strings.ToLower(strings.TrimSpace(input.Role))
	if role != "student" && role != "recruiter" && role != "tpo" && role != "admin" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Unsupported role."})
		return
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()
	tag, err := h.db.Exec(ctx, `UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2`, role, targetID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update user role."})
		return
	}
	if tag.RowsAffected() == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "User role updated.", "role": role})
}

func (h *Handler) UpdateStatus(c *gin.Context) {
	targetID := c.Param("id")
	actorID, _ := c.Get("user_id")
	if targetID == actorID {
		c.JSON(http.StatusBadRequest, gin.H{"error": "You cannot deactivate your own account."})
		return
	}

	var input struct {
		IsActive *bool `json:"is_active"`
	}
	if err := c.ShouldBindJSON(&input); err != nil || input.IsActive == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "is_active boolean is required."})
		return
	}
	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()
	tag, err := h.db.Exec(ctx, `UPDATE users SET is_active = $1, updated_at = NOW() WHERE id = $2`, *input.IsActive, targetID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not update account status."})
		return
	}
	if tag.RowsAffected() == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Account status updated.", "is_active": *input.IsActive})
}
