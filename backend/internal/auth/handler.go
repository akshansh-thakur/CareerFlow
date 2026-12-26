package auth

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"golang.org/x/crypto/bcrypt"
)

type Handler struct {
	db     *pgxpool.Pool
	tokens *TokenManager
}

func NewHandler(db *pgxpool.Pool, tokens *TokenManager) *Handler {
	return &Handler{db: db, tokens: tokens}
}

func (h *Handler) Register(c *gin.Context) {
	var input RegisterInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Provide a valid name, email, password (8-72 characters), and role."})
		return
	}

	input.FullName = strings.TrimSpace(input.FullName)
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))
	if input.Role != RoleStudent && input.Role != RoleRecruiter {
		c.JSON(http.StatusForbidden, gin.H{"error": "Public registration is available only for student and recruiter accounts."})
		return
	}
	if len(input.Password) > 72 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Password must not exceed 72 bytes."})
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not secure password."})
		return
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	var user User
	err = h.db.QueryRow(ctx, `
		INSERT INTO users (full_name, email, password_hash, role)
		VALUES ($1, $2, $3, $4)
		RETURNING id::text, full_name, email, role, created_at
	`, input.FullName, input.Email, string(hash), string(input.Role)).Scan(
		&user.ID, &user.FullName, &user.Email, &user.Role, &user.CreatedAt,
	)
	if err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "users_email_lower_unique") {
			c.JSON(http.StatusConflict, gin.H{"error": "An account with this email already exists."})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create account."})
		return
	}

	h.respondWithToken(c, user, http.StatusCreated)
}

func (h *Handler) Login(c *gin.Context) {
	var input LoginInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Provide a valid email and password."})
		return
	}
	input.Email = strings.ToLower(strings.TrimSpace(input.Email))

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	var user User
	var passwordHash string
	var active bool
	err := h.db.QueryRow(ctx, `
		SELECT id::text, full_name, email, role, password_hash, is_active, created_at
		FROM users WHERE LOWER(email) = $1
	`, input.Email).Scan(
		&user.ID, &user.FullName, &user.Email, &user.Role, &passwordHash, &active, &user.CreatedAt,
	)
	if err != nil || !active || bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte(input.Password)) != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password."})
		return
	}

	h.respondWithToken(c, user, http.StatusOK)
}

func (h *Handler) Me(c *gin.Context) {
	userID, ok := c.Get("user_id")
	if !ok {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthenticated."})
		return
	}

	ctx, cancel := context.WithTimeout(c.Request.Context(), 5*time.Second)
	defer cancel()

	var user User
	err := h.db.QueryRow(ctx, `
		SELECT id::text, full_name, email, role, created_at
		FROM users WHERE id = $1 AND is_active = TRUE
	`, userID).Scan(&user.ID, &user.FullName, &user.Email, &user.Role, &user.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Account not found or disabled."})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not load account."})
		return
	}
	c.JSON(http.StatusOK, gin.H{"user": user})
}

func (h *Handler) respondWithToken(c *gin.Context, user User, status int) {
	token, expiresAt, err := h.tokens.Issue(user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Could not create access token."})
		return
	}
	c.JSON(status, gin.H{
		"message": "Authentication successful.",
		"token": token,
		"expires_at": expiresAt,
		"user": user,
	})
}
