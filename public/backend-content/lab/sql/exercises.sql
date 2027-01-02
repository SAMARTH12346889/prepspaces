-- Run after schema.sql on SQLite. These SELECT statements do not mutate data.
-- Q1: Which courses have enrollments, including zero-enrollment courses?
SELECT c.id,c.title,COUNT(e.student_id) AS enrollments
FROM courses c LEFT JOIN enrollments e ON e.course_id=c.id
GROUP BY c.id,c.title ORDER BY c.id;

-- Q2: Find Alice's courses.
SELECT s.name,c.title FROM students s
JOIN enrollments e ON e.student_id=s.id JOIN courses c ON c.id=e.course_id
WHERE s.id=1 ORDER BY c.id;

-- Q3: Show students without enrollment.
SELECT s.id,s.name FROM students s
WHERE NOT EXISTS (SELECT 1 FROM enrollments e WHERE e.student_id=s.id)
ORDER BY s.id;

-- Q4: Compare plans before and after an index.
EXPLAIN QUERY PLAN SELECT student_id FROM enrollments WHERE course_id=10;
CREATE INDEX IF NOT EXISTS enrollments_course_idx ON enrollments(course_id,student_id);
EXPLAIN QUERY PLAN SELECT student_id FROM enrollments WHERE course_id=10;

-- Q5: Using the fixture, attempt an enrollment for Chen in course 20.
-- On UNIQUE/FK failure, roll back the complete transaction, not just the last statement.
BEGIN;
UPDATE courses SET seats=seats-1 WHERE id=20 AND seats>0;
INSERT INTO enrollments VALUES (3,20);
ROLLBACK;
SELECT id,seats FROM courses WHERE id=20;
