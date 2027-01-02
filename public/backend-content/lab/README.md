# PrepSpaces local backend learner lab

**Never deploy these applications.** They bind loopback (127.0.0.1), use disposable fixture accounts/passwords and memory-only storage. Do not reuse credentials or target PrepSpaces, real customer records, production domains or production services. No paid cloud service is required. First Maven dependency download needs internet; then cached dependencies can be used offline. Use full JDK 21 and Maven 3.6.3+ (3.9 recommended), Python 3.10+.

## 1. Project A (HTTP)
From `foundations-api`: `mvn test`; `mvn spring-boot:run`. Open http://127.0.0.1:8081/api/courses/1. Port 8081 is local only. Test GET/POST via Postman collection 01, or run the independent Python HTTP exercise using `python http_reference.py`.
 
## 2. Project B (learning API)
From `learning-api`: `mvn test`; `mvn spring-boot:run`. Port 8082. GET /api/courses, /api/courses/1, /actuator/health are public. Fixed test identities: alice/alice-lab-only, bob/bob-lab-only, admin/admin-lab-only. Use Basic auth on protected requests. For all writes, first retrieve GET /api/csrf with the matching user, keep the returned session cookie in the cookie jar, send the returned headerName/token. These are local demo accounts, not sign-in for PrepSpaces. Restart project to restore seed state.

Run the two collections from the first request in order on fresh processes OR run `python spring_smoke.py` after starting both apps. Do not run all three on the same mutated instance; restart before each full sequence. In Postman import JSON files from postman/, keep cookie jar enabled, run items in order; the tests store CSRF variables and check assertions. Do not publish collections to a public workspace or sync real credentials. If a CSRF token becomes invalid, retrieve a fresh token from the same active cookie context. Both collections passed 29 assertions through the Newman local runner; actual Postman desktop UI capture is a separate task.

## 3. SQL
Run `python sql_lab.py` and `python sql_lab.py --test`. These execute real SQLite in memory. Optional GUI: create a NEW disposable SQLite database, run schema.sql, then exercises.sql in sequence. To demonstrate duplicate failure use the Python runner (explicit rollback). Real PostgreSQL requires separate syntax/engine tests; do not claim this is PostgreSQL output.

## 4. Test notes
Tests are actual Spring MockMvc / H2 integration tests and Python SQLite tests. The optional Maven profile `-Pjre-compiler` uses Eclipse Java compiler for the JRE-only verification host; learners with a full JDK need not use it. The tests select Mockito subclass mock maker to avoid requiring dynamic VM attachment; these tests do not mock final classes.

This working practice scope does not implement production registration/JWT, external broker, Redis cluster, actual email, PostgreSQL migrations, or production deployment. The course supplies theoretical context for these extensions. No local lab source is meant to execute inside the PrepSpaces Workers backend.
