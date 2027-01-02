"""Tiny real loopback HTTP reference for M1/M2. Independent of Spring; no external network."""
import json, threading, urllib.request, urllib.error, http.server, sys
class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def respond(self,status,body,headers=None):
        data=json.dumps(body,separators=(",",":")).encode()
        self.send_response(status);self.send_header("Content-Type","application/json");self.send_header("Content-Length",str(len(data)))
        for k,v in (headers or {}).items(): self.send_header(k,v)
        self.end_headers();self.wfile.write(data)
    def do_GET(self):
        if self.path=="/api/courses/1":self.respond(200,{"id":1,"title":"Backend Basics"})
        else:self.respond(404,{"title":"Not Found","status":404})
    def do_POST(self):
        if self.path!="/api/courses":return self.respond(404,{"title":"Not Found","status":404})
        try:
            n=int(self.headers.get("Content-Length","0"))
            if n<0 or n>1024:return self.respond(400,{"title":"Invalid body","status":400})
            obj=json.loads(self.rfile.read(n))
            title=obj["title"]
            if not isinstance(title,str) or not title.strip() or len(title)>80:raise ValueError()
        except (ValueError,KeyError,TypeError):return self.respond(400,{"title":"Invalid body","status":400})
        self.respond(201,{"id":3,"title":title.strip()},{"Location":"/api/courses/3"})
def capture():
    with http.server.HTTPServer(("127.0.0.1",0),Handler) as server:
        t=threading.Thread(target=server.serve_forever,daemon=True);t.start()
        try:
            results=[]
            for method,path,body,status in [("GET","/api/courses/1",None,200),("GET","/api/courses/999",None,404),("POST","/api/courses",{"title":"Practice"},201),("POST","/api/courses",{"title":" "},400)]:
                req=urllib.request.Request("http://127.0.0.1:"+str(server.server_port)+path,method=method,data=None if body is None else json.dumps(body).encode(),headers={"Content-Type":"application/json"})
                try:r=urllib.request.urlopen(req,timeout=5)
                except urllib.error.HTTPError as e:r=e
                with r:
                    data=json.loads(r.read());assert r.status==status
                    results.append({"method":method,"path":path,"request":body,"status":r.status,"location":r.headers.get("Location"),"response":data})
            return results
        finally:server.shutdown();t.join()
if __name__=="__main__":print(json.dumps(capture(),indent=2))
