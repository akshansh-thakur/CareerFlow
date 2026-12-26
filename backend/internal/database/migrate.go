package database

import (
	"context"
	_ "embed"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

//go:embed migrations/001_create_users.sql
var createUsersSQL string

//go:embed migrations/002_create_student_profiles.sql
var createStudentProfilesSQL string

//go:embed migrations/003_create_placement_tables.sql
var createPlacementTablesSQL string

func Migrate(pool *pgxpool.Pool) error {
	ctx, cancel := context.WithTimeout(
		context.Background(),
		20*time.Second,
	)
	defer cancel()

	migrations := []struct {
		name string
		sql  string
	}{
		{
			name: "users",
			sql:  createUsersSQL,
		},
		{
			name: "student profiles",
			sql:  createStudentProfilesSQL,
		},
		{
			name: "placement tables",
			sql:  createPlacementTablesSQL,
		},
	}

	for _, migration := range migrations {
		if _, err := pool.Exec(ctx, migration.sql); err != nil {
			return fmt.Errorf(
				"apply %s migration: %w",
				migration.name,
				err,
			)
		}

		fmt.Printf("Migration applied: %s\n", migration.name)
	}

	return nil
}
