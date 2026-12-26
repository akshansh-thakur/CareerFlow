package opportunities

import "time"

type OpportunityInput struct {
	CompanyName          string    `json:"company_name" binding:"required,min=2,max=150"`
	JobTitle             string    `json:"job_title" binding:"required,min=2,max=200"`
	Description          string    `json:"description" binding:"required,min=10"`
	Location             string    `json:"location" binding:"omitempty,max=150"`
	JobType              string    `json:"job_type" binding:"required,oneof=internship full_time part_time contract"`
	WorkMode             string    `json:"work_mode" binding:"required,oneof=onsite remote hybrid"`
	SalaryMin            *float64  `json:"salary_min"`
	SalaryMax            *float64  `json:"salary_max"`
	MinCGPA              *float64  `json:"min_cgpa"`
	EligibleBranches     []string  `json:"eligible_branches"`
	EligiblePassingYears []int     `json:"eligible_passing_years"`
	RequiredSkills       []string  `json:"required_skills"`
	ApplicationDeadline  time.Time `json:"application_deadline" binding:"required"`
}

type Opportunity struct {
	ID                   string    `json:"id"`
	CreatedBy            string    `json:"created_by"`
	CompanyName          string    `json:"company_name"`
	JobTitle             string    `json:"job_title"`
	Description          string    `json:"description"`
	Location             string    `json:"location"`
	JobType              string    `json:"job_type"`
	WorkMode             string    `json:"work_mode"`
	SalaryMin            *float64  `json:"salary_min"`
	SalaryMax            *float64  `json:"salary_max"`
	MinCGPA              *float64  `json:"min_cgpa"`
	EligibleBranches     []string  `json:"eligible_branches"`
	EligiblePassingYears []int     `json:"eligible_passing_years"`
	RequiredSkills       []string  `json:"required_skills"`
	ApplicationDeadline  time.Time `json:"application_deadline"`
	Status               string    `json:"status"`
	CreatedAt            time.Time `json:"created_at"`
	UpdatedAt            time.Time `json:"updated_at"`
}

type StatusInput struct {
	Status string `json:"status" binding:"required,oneof=draft open closed"`
}
