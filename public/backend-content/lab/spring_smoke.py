"""After starting fresh Spring apps on ports 8081/8082, exercise loopback HTTP only."""
import urllib.request, urllib.error, http.cookiejar, json, base64
def client(port):
    jar=http.cookiejar.CookieJar()
    opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
    def request(method,path,expected,body=None,user=None,headers=None):
        h=dict(headers or {})
        if body is not None:h["Content-Type"]="application/json"
        if user:h["Authorization"]="Basic "+base64.b64encode((user+":"+user+"-lab-only").encode()).decode()
        req=urllib.request.Request(f"http://127.0.0.1:{port}"+path,data=None if body is None else json.dumps(body).encode(),method=method,headers=h)
        try:r=opener.open(req,timeout=10)
        except urllib.error.HTTPError as e:r=e
        with r:
            raw=r.read();assert r.status==expected,(path,r.status,expected,raw[:150])
            try:data=json.loads(raw)
            except ValueError:data=None
            if path!="/api/csrf":
                print(json.dumps({"method":method,"path":path,"status":r.status,"response":data,"location":r.headers.get("Location")}))
            return data
    return request
def main():
    f=client(8081);f("GET","/api/courses/1",200);f("GET","/api/courses/999",404)
    f("POST","/api/courses",201,{"title":"Practice"});f("POST","/api/courses",400,{"title":" "})
    a=client(8082);a("GET","/api/courses/2",200);a("GET","/api/me",401);a("GET","/api/me",200,user="alice")
    token=a("GET","/api/csrf",200,user="alice");csrf={token["headerName"]:token["token"]};h={**csrf,"Idempotency-Key":"smoke-1"}
    a("POST","/api/courses/2/enroll",201,user="alice",headers=h)
    a("POST","/api/courses/2/enroll",200,user="alice",headers=h)
    a("POST","/api/courses/1/enroll",409,user="alice",headers=h)
    a("PUT","/api/admin/courses/1",403,{"title":"Forbidden"},user="alice",headers=csrf)
    b=client(8082);b("GET","/api/me/enrollments",200,user="bob")
    admin=client(8082);token=admin("GET","/api/csrf",200,user="admin");ch={token["headerName"]:token["token"]}
    admin("GET","/api/admin/cache/1",200,user="admin")
    admin("PUT","/api/admin/courses/1",200,{"title":"New Title"},user="admin",headers=ch)
    assert admin("GET","/api/admin/cache/1",200,user="admin")["title"]=="New Title"
    assert admin("POST","/api/admin/outbox/run",200,user="admin",headers=ch)["delivered"]==1
    assert admin("POST","/api/admin/outbox/run",200,user="admin",headers=ch)["delivered"]==0
    assert len(a("GET","/api/me/notifications",200,user="alice"))==1
    a("GET","/actuator/health",200)
if __name__=="__main__":main()
