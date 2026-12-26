package main

import (
	"log"
	"time"

	"careerflow/backend/internal/auth"
	"careerflow/backend/internal/config"
	"careerflow/backend/internal/database"
	"careerflow/backend/internal/middleware"
	"careerflow/backend/internal/routes"
	"os"

	"github.com/gin-gonic/gin"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("load configuration: %v", err)
	}
	if cfg.AppEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	db, err := database.Connect(cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("database startup failed: %v", err)
	}
	defer db.Close()

	if err := database.Migrate(db); err != nil {
		log.Fatalf("database migration failed: %v", err)
	}

	tokens := auth.NewTokenManager(cfg.JWTSecret, time.Duration(cfg.JWTTTLHours)*time.Hour)

	router := gin.New()
	router.Use(gin.Logger(), gin.Recovery())
	frontendOrigin := os.Getenv("FRONTEND_ORIGIN")

	if frontendOrigin == "" {
		frontendOrigin = "http://localhost:5173"
	}

	router.Use(middleware.CORS(frontendOrigin))
	routes.Register(router, db, tokens)

	log.Printf("CareerFlow API listening on :%s", cfg.AppPort)
	if err := router.Run(":" + cfg.AppPort); err != nil {
		log.Fatalf("server stopped: %v", err)
	}
}
