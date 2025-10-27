-- Clean Database Setup - No RLS recursion issues
-- Run this in your Supabase SQL editor

-- Drop existing tables if they exist
DROP TABLE IF EXISTS book_issues CASCADE;
DROP TABLE IF EXISTS books CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

-- Create students table
CREATE TABLE students (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create admins table
CREATE TABLE admins (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create books table
CREATE TABLE books (
    id SERIAL PRIMARY KEY,
    book_id INTEGER UNIQUE NOT NULL,
    title VARCHAR(500) NOT NULL,
    author VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    quantity INTEGER DEFAULT 0,
    isbn VARCHAR(20) UNIQUE,
    description TEXT,
    published_year INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create book_issues table
CREATE TABLE book_issues (
    id SERIAL PRIMARY KEY,
    issue_id INTEGER UNIQUE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    book_id INTEGER REFERENCES books(book_id) ON DELETE CASCADE,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    return_date DATE,
    status VARCHAR(20) DEFAULT 'Issued',
    fine DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_issues ENABLE ROW LEVEL SECURITY;

-- Create simple policies without recursion

-- Students policies
CREATE POLICY "Students select own data" ON students
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Students update own data" ON students
    FOR UPDATE USING (auth.uid() = user_id);

-- Admins policies (simple, no recursion)
CREATE POLICY "Admins select own data" ON admins
    FOR SELECT USING (auth.uid() = user_id);

-- For now, allow all operations on books and book_issues for testing
CREATE POLICY "Books allow all" ON books FOR ALL USING (true);
CREATE POLICY "Book issues allow all" ON book_issues FOR ALL USING (true);

-- Insert sample books data
INSERT INTO books (book_id, title, author, category, quantity, isbn, published_year) VALUES
(1, 'Database Management Systems', 'Korth', 'CS', 5, '978-0072465631', 2020),
(2, 'Introduction to Algorithms', 'Cormen', 'CS', 2, '978-0262033848', 2022),
(3, 'Operating System Concepts', 'Silberschatz', 'CS', 0, '978-1119800363', 2021),
(4, 'Computer Networks', 'Tanenbaum', 'CS', 3, '978-0132126953', 2023),
(5, 'Web Development with React', 'Wes Bos', 'IT', 4, '978-1234567890', 2022),
(6, 'Machine Learning Basics', 'Andrew Ng', 'AI-ML', 2, '978-0984567890', 2021);

-- Create indexes
CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_student_id ON students(student_id);
CREATE INDEX idx_admins_user_id ON admins(user_id);
CREATE INDEX idx_admins_email ON admins(email);
CREATE INDEX idx_books_book_id ON books(book_id);
CREATE INDEX idx_book_issues_user_id ON book_issues(user_id);
CREATE INDEX idx_book_issues_book_id ON book_issues(book_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admins_updated_at BEFORE UPDATE ON admins
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_books_updated_at BEFORE UPDATE ON books
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_book_issues_updated_at BEFORE UPDATE ON book_issues
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Success message
SELECT 'Clean database setup completed successfully!' as message;
