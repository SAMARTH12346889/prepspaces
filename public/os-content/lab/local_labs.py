#!/usr/bin/env python3
"""Safe, bounded local-only demonstrations. Run as an ordinary user; no internet or sudo."""
import argparse, os, stat, tempfile, socket, threading, time, pathlib, sys
from collections import deque

def links():
    with tempfile.TemporaryDirectory() as td:
        p=pathlib.Path(td);a=p/'data';a.write_text('hello\n');b=p/'hard';c=p/'sym'
        os.link(a,b);os.symlink('data',c)
        print('hard link same inode:', a.stat().st_ino==b.stat().st_ino)
        print('symlink has own inode:', c.lstat().st_ino!=a.stat().st_ino)
        a.unlink();print('hard link survives:',b.read_text().strip());print('symlink dangling:',not c.exists())

def durable():
    with tempfile.TemporaryDirectory() as td:
        d=pathlib.Path(td); dst=d/'state.txt';dst.write_text('old\n')
        fd,name=tempfile.mkstemp(dir=d,prefix='state-')
        try:
            with os.fdopen(fd,'w') as f:
                f.write('new\n');f.flush();os.fsync(f.fileno())
            os.replace(name,dst)
            dirfd=os.open(d,os.O_RDONLY|os.O_DIRECTORY)
            try: os.fsync(dirfd)
            finally: os.close(dirfd)
            print('replacement file contents:',dst.read_text().strip())
        finally:
            if os.path.exists(name):os.unlink(name)
    print('No power-loss claim: this confirms the normal execution path only.')

def store():
    # Cap at 1 MiB; file is isolated in a temporary directory.
    with tempfile.TemporaryDirectory() as td:
        f=pathlib.Path(td)/'sample';payload=b'x'*1024*1024
        t=time.perf_counter()
        with f.open('wb') as h:
            h.write(payload);h.flush();os.fsync(h.fileno())
        elapsed=time.perf_counter()-t
        print('bytes written:',len(payload));print('durable-write path completed; local elapsed ms:',round(elapsed*1000,2))
        print('One sample is not a storage benchmark; cache, filesystem and device vary.')

def sockets():
    # AF_UNIX, local temporary socket path only. No public address.
    with tempfile.TemporaryDirectory() as td:
        sockpath=str(pathlib.Path(td)/'demo.sock');errors=[]
        with socket.socket(socket.AF_UNIX,socket.SOCK_STREAM) as srv:
            srv.settimeout(3);srv.bind(sockpath);srv.listen(1)
            def client():
                try:
                    with socket.socket(socket.AF_UNIX,socket.SOCK_STREAM) as c:
                        c.settimeout(3);c.connect(sockpath);c.sendall(b'hello\n');c.shutdown(socket.SHUT_WR)
                except Exception as e:errors.append(e)
            th=threading.Thread(target=client);th.start()
            with srv.accept()[0] as conn:
                conn.settimeout(3);parts=[]
                while True:
                    b=conn.recv(2)
                    if not b:break
                    parts.append(b)
                print('read chunks:',repr(parts));print('assembled:',b''.join(parts).decode().strip())
            th.join(timeout=4)
        if errors:raise errors[0]
        if th.is_alive():raise RuntimeError('client failed to finish')

def perms():
    with tempfile.TemporaryDirectory() as td:
        f=pathlib.Path(td)/'sample'; f.write_text('notes\n'); f.chmod(0o640)
        print('mode bits:',oct(stat.S_IMODE(f.stat().st_mode)));print('symbolic:',stat.filemode(f.stat().st_mode))
        print('Effective access also depends on credentials, ACLs, directory traversal and policy.')

def proc():
    # Read only this process's status, not another person's data.
    labels=('State:','Threads:','VmRSS:','VmSize:')
    print('Read-only /proc/self/status excerpt:')
    for line in pathlib.Path('/proc/self/status').read_text().splitlines():
        if line.startswith(labels):print(line)
    print('RSS and virtual size are different measures; values vary per run.')

def allocator():
    # Byte-array teaching model, not a malloc implementation.
    holes=[(0,12),(20,8),(35,4)]
    request=6
    for label,key in [('first fit',lambda h:h[0]),('best fit',lambda h:h[1])]:
        start,n=min((h for h in holes if h[1]>=request),key=key)
        print(label, 'allocates', (start,request), 'leftover hole',(start+request,n-request))

def cache():
    # Count cache lines touched in a model. Does NOT measure CPU cache or speed.
    rows,cols,element,line=4,4,8,32
    for name,order in [('row-major',[(r,c) for r in range(rows) for c in range(cols)]),('column traversal',[(r,c) for c in range(cols) for r in range(rows)])]:
        ids=[(r*cols+c)*element//line for r,c in order]
        transitions=sum(i==0 or x!=ids[i-1] for i,x in enumerate(ids))
        print(name, 'cache-line transitions:',transitions,'unique lines:',len(set(ids)))

def namespaces():
    # Only our own process metadata.
    for n in ('pid','mnt','net','user'):
        try:
            v=os.readlink('/proc/self/ns/'+n);print(n, v.split('[')[0].rstrip(':')+' (namespace identifier available)')
        except OSError as e:print(n,'not available:',type(e).__name__)
    f=pathlib.Path('/sys/fs/cgroup/memory.max')
    print('cgroup v2 memory.max readable:',f.is_file() and os.access(f,os.R_OK))

DEMOS={'links':links,'durable':durable,'storage':store,'socket':sockets,'permissions':perms,'proc':proc,'allocator':allocator,'cache':cache,'namespaces':namespaces}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('demo',choices=DEMOS);a=p.parse_args();DEMOS[a.demo]()
