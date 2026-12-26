CREATE TABLE IF NOT EXISTS job_opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    created_by UUID NOT NULL
        REFERENCES users(id) ON DELETE RESTRICT,

    company_name VARCHAR(150) NOT NULL,
    job_title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,

    location VARCHAR(150),
    job_type VARCHAR(30) NOT NULL
        CHECK (job_type IN ('internship', 'full_time', 'part_time', 'contract')),

    work_mode VARCHAR(20) NOT NULL DEFAULT 'onsite'
        CHECK (work_mode IN ('onsite', 'remote', 'hybrid')),

    salary_min NUMERIC(12,2),
    salary_max NUMERIC(12,2),

    min_cgpa NUMERIC(4,2)
        CHECK (min_cgpa BETWEEN 0 AND 10),

    eligible_branches TEXT[] NOT NULL DEFAULT '{}',
    eligible_passing_years INTEGER[] NOT NULL DEFAULT '{}',
    required_skills TEXT[] NOT NULL DEFAULT '{}',

    application_deadline DATE NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'open', 'closed')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CHECK (salary_min IS NULL OR salary_min >= 0),
    CHECK (salary_max IS NULL OR salary_max >= 0),
    CHECK (
        salary_min IS NULL
        OR salary_max IS NULL
        OR salary_max >= salary_min
    )
);

CREATE INDEX IF NOT EXISTS idx_opportunities_created_by
    ON job_opportunities(created_by);

CREATE INDEX IF NOT EXISTS idx_opportunities_status
    ON job_opportunities(status);

CREATE INDEX IF NOT EXISTS idx_opportunities_deadline
    ON job_opportunities(application_deadline);


CREATE TABLE IF NOT EXISTS job_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    opportunity_id UUID NOT NULL
        REFERENCES job_opportunities(id) ON DELETE RESTRICT,

    student_id UUID NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

    status VARCHAR(20) NOT NULL DEFAULT 'applied'
        CHECK (
            status IN (
                'applied',
                'shortlisted',
                'rejected',
                'selected',
                'withdrawn'
            )
        ),

    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (opportunity_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_applications_student
    ON job_applications(student_id);

CREATE INDEX IF NOT EXISTS idx_applications_opportunity
    ON job_applications(opportunity_id);

CREATE INDEX IF NOT EXISTS idx_applications_status
    ON job_applications(status);
