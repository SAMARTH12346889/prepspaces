"""Safe real loopback-only demos. This script never contacts any public server."""
import socket, threading, http.client
from http.server import BaseHTTPRequestHandler, HTTPServer
from queue import Queue

def tcp_framing():
    with socket.socket() as listener:
        listener.bind(('127.0.0.1',0));listener.listen(1);listener.settimeout(3)
        def server():
            with listener.accept()[0] as conn:
                conn.sendall(b'alpha\nbeta\n')
        t=threading.Thread(target=server);t.start()
        with socket.create_connection(listener.getsockname(),timeout=3) as c:
            data=b'';sizes=[]
            while True:
                chunk=c.recv(3)
                if not chunk:break
                sizes.append(len(chunk));data+=chunk
        t.join(3)
    assert data==b'alpha\nbeta\n'
    print('TCP receive chunk sizes:',sizes)
    print('TCP complete records:',data.decode().splitlines())
def udp_datagrams():
    with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s, socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as c:
        s.bind(('127.0.0.1',0));s.settimeout(3)
        for packet in (b'alpha',b'beta'):c.sendto(packet,s.getsockname())
        messages=[s.recvfrom(1024)[0].decode(),s.recvfrom(1024)[0].decode()]
    assert messages==['alpha','beta'];print('UDP datagrams:',messages)
class Handler(BaseHTTPRequestHandler):
    tag='"lab-v1"'
    def log_message(self,*args):pass
    def do_GET(self):
        if self.headers.get('If-None-Match')==self.tag:
            self.send_response(304);self.send_header('ETag',self.tag);self.send_header('Cache-Control','max-age=60');self.end_headers();return
        body=b'PrepSpaces lab\n'
        self.send_response(200);self.send_header('ETag',self.tag);self.send_header('Cache-Control','max-age=60')
        self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
def http_cache():
    with HTTPServer(('127.0.0.1',0),Handler) as server:
        t=threading.Thread(target=server.serve_forever,daemon=True);t.start()
        try:
            c=http.client.HTTPConnection(*server.server_address,timeout=3)
            c.request('GET','/lesson');r=c.getresponse();tag=r.getheader('ETag');body=r.read();print('First:',r.status,tag,len(body),'body bytes'); assert r.status==200
            c.request('GET','/lesson',headers={'If-None-Match':tag});r=c.getresponse();body=r.read();print('Revalidate:',r.status,len(body),'body bytes');assert r.status==304 and len(body)==0
            c.close()
        finally:server.shutdown();t.join(3)
if __name__=='__main__':tcp_framing();udp_datagrams();http_cache()
