"""Real SQLite exercise runner. Uses a disposable in-memory database."""
import sqlite3, pathlib, json, unittest, sys
ROOT=pathlib.Path(__file__).parent
def connect():
    db=sqlite3.connect(":memory:",isolation_level=None)
    db.executescript((ROOT/"sql/schema.sql").read_text())
    return db
def rows(db,q,args=()):
    return [list(r) for r in db.execute(q,args)]
def evidence(db):
    results={}
    results["course_counts"]=rows(db,"SELECT c.id,c.title,COUNT(e.student_id) FROM courses c LEFT JOIN enrollments e ON e.course_id=c.id GROUP BY c.id,c.title ORDER BY c.id")
    results["alice_courses"]=rows(db,"SELECT s.name,c.title FROM students s JOIN enrollments e ON e.student_id=s.id JOIN courses c ON c.id=e.course_id WHERE s.id=? ORDER BY c.id",(1,))
    results["unenrolled"]=rows(db,"SELECT id,name FROM students s WHERE NOT EXISTS(SELECT 1 FROM enrollments e WHERE e.student_id=s.id)")
    results["plan_before"]=rows(db,"EXPLAIN QUERY PLAN SELECT student_id FROM enrollments WHERE course_id=10")
    db.execute("CREATE INDEX enrollments_course_idx ON enrollments(course_id,student_id)")
    results["plan_after"]=rows(db,"EXPLAIN QUERY PLAN SELECT student_id FROM enrollments WHERE course_id=10")
    db.execute("BEGIN")
    db.execute("UPDATE courses SET seats=seats-1 WHERE id=20 AND seats>0")
    results["during_transaction"]=rows(db,"SELECT id,seats FROM courses WHERE id=20")
    try: db.execute("INSERT INTO enrollments VALUES(1,20)")
    except sqlite3.IntegrityError:
        db.execute("ROLLBACK");results["duplicate"]="rejected; rollback executed"
    results["after_rollback"]=rows(db,"SELECT id,seats FROM courses WHERE id=20")
    db.execute("BEGIN")
    assert db.execute("UPDATE courses SET seats=seats-1 WHERE id=20 AND seats>0").rowcount==1
    db.execute("INSERT INTO enrollments VALUES(3,20)")
    db.execute("COMMIT")
    results["after_commit"]=rows(db,"SELECT id,seats FROM courses WHERE id=20")
    results["chen_enrollments"]=rows(db,"SELECT student_id,course_id FROM enrollments WHERE student_id=3")
    return results
class SQLTests(unittest.TestCase):
    def test_counts_and_left_join(self):
        with connect() as db: self.assertEqual(evidence(db)["course_counts"],[[10,"Backend Basics",2],[20,"SQL Essentials",1],[30,"Closed Course",0]])
    def test_join_and_anti_join(self):
        with connect() as db:
            r=evidence(db);self.assertEqual(r["alice_courses"],[["Alice","Backend Basics"],["Alice","SQL Essentials"]]);self.assertEqual(r["unenrolled"],[[3,"Chen"]])
    def test_index_plan(self):
        with connect() as db:
            r=evidence(db);self.assertIn("SCAN",r["plan_before"][0][3]);self.assertIn("enrollments_course_idx",r["plan_after"][0][3])
    def test_rollback_and_commit(self):
        with connect() as db:
            r=evidence(db);self.assertEqual(r["during_transaction"],[[20,0]]);self.assertEqual(r["after_rollback"],[[20,1]]);self.assertEqual(r["after_commit"],[[20,0]]);self.assertEqual(r["chen_enrollments"],[[3,20]])
    def test_foreign_key(self):
        with connect() as db:
            with self.assertRaises(sqlite3.IntegrityError): db.execute("INSERT INTO enrollments VALUES(99,10)")
    def test_check_constraint(self):
        with connect() as db:
            with self.assertRaises(sqlite3.IntegrityError):db.execute("UPDATE courses SET seats=-1 WHERE id=20")
if __name__=="__main__":
    if "--test" in sys.argv:unittest.main(argv=[sys.argv[0]],verbosity=2)
    else:
        with connect() as db:print(json.dumps(evidence(db),indent=2))
