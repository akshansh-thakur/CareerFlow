package applications

import "time"

type Application struct {
	ID           string    `json:"id"`
	OpportunityID string    `json:"opportunity_id"`
	StudentID    string    `json:"student_id"`
	StudentName  string    `json:"student_name"`
	StudentEmail string    `json:"student_email"`
	CompanyName  string    `json:"company_name"`
	JobTitle     string    `json:"job_title"`
	Status       string    `json:"status"`
	AppliedAt    time.Time `json:"applied_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type StatusInput struct {
	Status string `json:"status" binding:"required,oneof=shortlisted rejected selected"`
}