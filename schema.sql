CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    roll_no VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    gender VARCHAR(10) NOT NULL,
    dob DATE NOT NULL,
    department VARCHAR(50) NOT NULL,
    semester VARCHAR(20) NOT NULL,
    cgpa DECIMAL(3,2) NOT NULL,
    address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample Data
INSERT INTO students (roll_no, full_name, email, phone, gender, dob, department, semester, cgpa, address) VALUES
('BCS-2023-001', 'Ali Ahmed', 'ali.ahmed@university.edu.pk', '0300-1234567', 'Male', '2003-04-12', 'Computer Science', '5th', 3.65, 'Johar Town, Lahore'),
('BCS-2023-002', 'Ayesha Khan', 'ayesha.khan@university.edu.pk', '0321-9876543', 'Female', '2003-08-25', 'Software Engineering', '5th', 3.82, 'Gulberg III, Lahore')
ON CONFLICT (roll_no) DO NOTHING;