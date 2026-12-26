package routes

import (
	"context"
	"net/http"
	"time"

	"careerflow/backend/internal/admin"
	"careerflow/backend/internal/auth"

	"careerflow/backend/internal/applications"
	"careerflow/backend/internal/opportunities"
	"careerflow/backend/internal/student"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
)

func Register(router *gin.Engine, db *pgxpool.Pool, tokens *auth.TokenManager) {

	router.GET("/health", func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(c.Request.Context(), 2*time.Second)
		defer cancel()
		if err := db.Ping(ctx); err != nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{"status": "error", "database": "unavailable"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"status": "ok", "service": "careerflow-api", "database": "connected"})

	})

	api := router.Group("/api/v1")
	api.GET("", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"name": "CareerFlow API", "version": "v1",
			"message": "Integrated Campus Placement & Recruitment Platform",
		})
	})

	authHandler := auth.NewHandler(db, tokens)
	authRoutes := api.Group("/auth")
	authRoutes.POST("/register", authHandler.Register)
	authRoutes.POST("/login", authHandler.Login)

	protected := authRoutes.Group("")
	protected.Use(auth.Authentication(tokens))
	protected.GET("/me", authHandler.Me)

	// Example role-protected endpoint; business endpoints will be added in later phases.
	api.GET("/tpo/dashboard", auth.Authentication(tokens), auth.RequireRoles(auth.RoleTPO, auth.RoleAdmin), func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"message": "TPO dashboard access granted."})
	})
	adminHandler := admin.NewHandler(db)

	adminRoutes := api.Group("/admin")
	adminRoutes.Use(
		auth.Authentication(tokens),
		auth.RequireRoles(auth.RoleAdmin),
	)

	adminRoutes.GET("/users", adminHandler.ListUsers)

	adminRoutes.PATCH(
		"/users/:id/role",
		adminHandler.UpdateRole,
	)

	adminRoutes.PATCH(
		"/users/:id/status",
		adminHandler.UpdateStatus,
	)

	// Student management
	studentHandler := student.NewHandler(db)

	studentRoutes := api.Group("/students")
	studentRoutes.Use(auth.Authentication(tokens))

	// Student's own profile
	studentRoutes.POST(
		"/profile",
		auth.RequireRoles(auth.RoleStudent),
		studentHandler.SaveProfile,
	)

	studentRoutes.GET(
		"/profile",
		auth.RequireRoles(auth.RoleStudent),
		studentHandler.GetMyProfile,
	)

	studentRoutes.PUT(
		"/profile",
		auth.RequireRoles(auth.RoleStudent),
		studentHandler.SaveProfile,
	)

	// TPO and Admin student directory
	studentRoutes.GET(
		"",
		auth.RequireRoles(auth.RoleTPO, auth.RoleAdmin),
		studentHandler.ListStudents,
	)

	studentRoutes.GET(
		"/:id",
		auth.RequireRoles(auth.RoleTPO, auth.RoleAdmin),
		studentHandler.GetStudent,
	)

	// Placement opportunities
	// Placement opportunities
	opportunityHandler := opportunities.NewHandler(db)
	applicationHandler := applications.NewHandler(db)

	opportunityRoutes := api.Group("/opportunities")
	opportunityRoutes.Use(auth.Authentication(tokens))

	// Create opportunities
	opportunityRoutes.POST(
		"",
		auth.RequireRoles(
			auth.RoleRecruiter,
			auth.RoleTPO,
			auth.RoleAdmin,
		),
		opportunityHandler.Create,
	)

	// Browse opportunities
	opportunityRoutes.GET(
		"",
		opportunityHandler.List,
	)

	// View opportunity details
	opportunityRoutes.GET(
		"/:id",
		opportunityHandler.Get,
	)

	// Update opportunity
	opportunityRoutes.PUT(
		"/:id",
		auth.RequireRoles(
			auth.RoleRecruiter,
			auth.RoleTPO,
			auth.RoleAdmin,
		),
		opportunityHandler.Update,
	)

	// Publish, close or return to draft
	opportunityRoutes.PATCH(
		"/:id/status",
		auth.RequireRoles(
			auth.RoleRecruiter,
			auth.RoleTPO,
			auth.RoleAdmin,
		),
		opportunityHandler.UpdateStatus,
	)

	// Job applications
	applicationRoutes := api.Group("/applications")
	applicationRoutes.Use(auth.Authentication(tokens))

	// Student views their own applications
	applicationRoutes.GET(
		"/me",
		auth.RequireRoles(auth.RoleStudent),
		applicationHandler.MyApplications,
	)

	// Recruiter, TPO and Admin update application status
	applicationRoutes.PATCH(
		"/:id/status",
		auth.RequireRoles(
			auth.RoleRecruiter,
			auth.RoleTPO,
			auth.RoleAdmin,
		),
		applicationHandler.UpdateStatus,
	)

	// Students apply for opportunities
	opportunityRoutes.POST(
		"/:id/applications",
		auth.RequireRoles(auth.RoleStudent),
		applicationHandler.Apply,
	)

	// Recruiter, TPO and Admin view applicants
	opportunityRoutes.GET(
		"/:id/applications",
		auth.RequireRoles(
			auth.RoleRecruiter,
			auth.RoleTPO,
			auth.RoleAdmin,
		),
		applicationHandler.ListApplicants,
	)
}
