package student

import "time"

type ProfileInput struct {
	EnrollmentNumber string   `json:"enrollment_number" binding:"omitempty,max=50"`
	Branch           string   `json:"branch" binding:"omitempty,max=100"`
	Semester         *int     `json:"semester"`
	CGPA             *float64 `json:"cgpa"`
	PassingYear      *int     `json:"passing_year"`
	Phone            string   `json:"phone" binding:"omitempty,max=20"`
	Skills           []string `json:"skills"`
	GitHubURL        string   `json:"github_url" binding:"omitempty,url"`
	LinkedInURL      string   `json:"linkedin_url" binding:"omitempty,url"`
	ResumeURL        string   `json:"resume_url" binding:"omitempty,url"`
}

type StudentProfile struct {
	ID               string    `json:"id"`
	UserID           string    `json:"user_id"`
	FullName         string    `json:"full_name"`
	Email            string    `json:"email"`
	EnrollmentNumber string    `json:"enrollment_number"`
	Branch           string    `json:"branch"`
	Semester         *int      `json:"semester"`
	CGPA             *float64  `json:"cgpa"`
	PassingYear      *int      `json:"passing_year"`
	Phone            string    `json:"phone"`
	Skills           []string  `json:"skills"`
	GitHubURL        string    `json:"github_url"`
	LinkedInURL      string    `json:"linkedin_url"`
	ResumeURL        string    `json:"resume_url"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}
