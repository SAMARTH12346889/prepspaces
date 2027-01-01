#!/usr/bin/env python3
"""Local-only TCP stream framing lab. Binds only to loopback, ephemeral port. No internet."""
import socket, threading
errors=[]
with socket.socket(socket.AF_INET,socket.SOCK_STREAM) as srv:
    srv.settimeout(3)
    srv.bind(('127.0.0.1',0))
    srv.listen(1)
    endpoint=srv.getsockname()
    def client():
        try:
            with socket.create_connection(endpoint,timeout=3) as c:
                c.sendall(b'one\ntwo\n')
                c.shutdown(socket.SHUT_WR)
        except Exception as exc:errors.append(exc)
    t=threading.Thread(target=client);t.start()
    conn,_=srv.accept()
    with conn:
        conn.settimeout(3)
        buf=bytearray();messages=[]
        while True:
            chunk=conn.recv(3)
            if not chunk:break
            print('recv bytes',len(chunk))
            buf.extend(chunk)
            while b'\n' in buf:
                line,_,rest=buf.partition(b'\n');buf=bytearray(rest)
                messages.append(line.decode('utf-8'))
            if len(buf)>64:raise ValueError('frame exceeds teaching limit')
        assert not buf and messages==['one','two']
        print('complete messages:',messages)
    t.join(timeout=4)
    if t.is_alive():raise RuntimeError('client timeout')
    if errors:raise errors[0]
