PRAGMA foreign_keys=ON;
CREATE TABLE students(id INTEGER PRIMARY KEY,name TEXT NOT NULL);
CREATE TABLE courses(id INTEGER PRIMARY KEY,title TEXT NOT NULL,seats INTEGER NOT NULL CHECK(seats>=0));
CREATE TABLE enrollments(student_id INTEGER NOT NULL REFERENCES students(id),course_id INTEGER NOT NULL REFERENCES courses(id),PRIMARY KEY(student_id,course_id));
INSERT INTO students VALUES (1,'Alice'),(2,'Bob'),(3,'Chen');
INSERT INTO courses VALUES (10,'Backend Basics',2),(20,'SQL Essentials',1),(30,'Closed Course',0);
INSERT INTO enrollments VALUES (1,10),(2,10),(1,20);
