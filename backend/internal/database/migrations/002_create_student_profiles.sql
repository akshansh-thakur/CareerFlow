CREATE TABLE IF NOT EXISTS student_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES users(id) ON DELETE CASCADE,

    enrollment_number VARCHAR(50) UNIQUE,
    branch VARCHAR(100),
    semester INTEGER CHECK (semester BETWEEN 1 AND 12),
    cgpa NUMERIC(4,2) CHECK (cgpa BETWEEN 0 AND 10),
    passing_year INTEGER,
    phone VARCHAR(20),

    skills TEXT[] NOT NULL DEFAULT '{}',

    github_url TEXT,
    linkedin_url TEXT,
    resume_url TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_profiles_branch
    ON student_profiles(branch);

CREATE INDEX IF NOT EXISTS idx_student_profiles_passing_year
    ON student_profiles(passing_year); 