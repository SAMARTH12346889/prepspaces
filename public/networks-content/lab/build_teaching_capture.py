"""Build synthetic Ethernet/IPv4 packets into a libpcap file; never creates sockets or transmits packets.
Addresses are documentation ranges, traffic is fictional, payloads contain no private data."""
import struct, ipaddress
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
def ck(data):
    if len(data)%2:data+=b'\0'
    total=sum(struct.unpack('!%dH'%(len(data)//2),data))
    while total>>16:total=(total&65535)+(total>>16)
    return (~total)&65535
def addr(s):return ipaddress.IPv4Address(s).packed
def mac(s):return bytes.fromhex(s.replace(':',''))
C,D,G=map(mac,['02:00:00:00:00:10','02:00:00:00:00:53','02:00:00:00:00:01'])
CLIENT,DNS,REMOTE,GATEWAY='192.0.2.10','192.0.2.53','198.51.100.20','192.0.2.1'
def eth(src,dst,typ,data):return (dst+src+struct.pack('!H',typ)+data).ljust(60,b'\0')
def arp(op,sha,spa,tha,tpa):return struct.pack('!HHBBH',1,0x800,6,4,op)+sha+addr(spa)+tha+addr(tpa)
ipid=0
def ipv4(src,dst,proto,payload,ttl=64):
    global ipid;ipid+=1
    h=struct.pack('!BBHHHBBH4s4s',0x45,0,20+len(payload),ipid,0x4000,ttl,proto,0,addr(src),addr(dst))
    h=h[:10]+struct.pack('!H',ck(h))+h[12:]
    return h+payload
def pseudo(src,dst,proto,payload):return addr(src)+addr(dst)+struct.pack('!BBH',0,proto,len(payload))+payload
def udp(src,dst,sp,dp,data):
    h=struct.pack('!HHHH',sp,dp,8+len(data),0);c=ck(pseudo(src,dst,17,h+data)) or 0xffff
    return h[:6]+struct.pack('!H',c)+data
def tcp(src,dst,sp,dp,seq,ack,flags,data=b''):
    h=struct.pack('!HHIIBBHHH',sp,dp,seq,ack,0x50,flags,64240,0,0)
    c=ck(pseudo(src,dst,6,h+data))
    return h[:16]+struct.pack('!H',c)+h[18:]+data
def dns_name(name):return b''.join(bytes([len(x)])+x.encode('ascii') for x in name.split('.'))+b'\0'
def dns_query(id,name):return struct.pack('!HHHHHH',id,0x0100,1,0,0,0)+dns_name(name)+struct.pack('!HH',1,1)
def dns_reply(id,name,answer=None):
    # NXDOMAIN here is sufficient as teaching message, but omits SOA: not a negative TTL demonstration.
    code=0x8180 if answer else 0x8183
    m=struct.pack('!HHHHHH',id,code,1,bool(answer),0,0)+dns_name(name)+struct.pack('!HH',1,1)
    if answer:m+=b'\xc0\x0c'+struct.pack('!HHIH',1,1,120,4)+addr(answer)
    return m
frames=[]
def emit(ts,frame):frames.append((ts,frame))
def dat(ts,src,dst,sm,dm,sp,dp,payload):
    emit(ts,eth(sm,dm,0x0800,ipv4(src,dst,17,udp(src,dst,sp,dp,payload))))
def seg(ts,src,dst,sm,dm,sp,dp,seq,ack,flags,data=b''):
    emit(ts,eth(sm,dm,0x0800,ipv4(src,dst,6,tcp(src,dst,sp,dp,seq,ack,flags,data))))
def build(path):
    global ipid
    frames.clear();ipid=0
    emit(0,eth(C,b'\xff'*6,0x0806,arp(1,C,CLIENT,b'\0'*6,GATEWAY)))
    emit(1000,eth(G,C,0x0806,arp(2,G,GATEWAY,C,CLIENT)))
    # Assume DNS neighbor cache already populated, so no extra ARP exchange.
    dat(2000,CLIENT,DNS,C,D,53000,53,dns_query(0x1234,'lab.example'))
    dat(12000,DNS,CLIENT,D,C,53,53000,dns_reply(0x1234,'lab.example',REMOTE))
    request=b'GET /health HTTP/1.1\r\nHost: lab.example\r\nConnection: close\r\n\r\n'
    body=b'OK\n';response=b'HTTP/1.1 200 OK\r\nContent-Length: 3\r\nConnection: close\r\n\r\n'+body
    c,s=1000,7000;sp,dp=50000,80
    def to(t,seq,ack,fl,data=b''):seg(t,CLIENT,REMOTE,C,G,sp,dp,seq,ack,fl,data)
    def fr(t,seq,ack,fl,data=b''):seg(t,REMOTE,CLIENT,G,C,dp,sp,seq,ack,fl,data)
    to(20000,c,0,2);fr(40000,s,c+1,0x12);to(41000,c+1,s+1,0x10)
    to(42000,c+1,s+1,0x18,request);c+=1+len(request);s+=1
    fr(62000,s,c,0x10)
    fr(65000,s,c,0x18,response);s+=len(response)
    to(85000,c,s,0x10);fr(90000,s,c,0x11);s+=1
    to(110000,c,s,0x10);to(111000,c,s,0x11);c+=1
    fr(131000,s,c,0x10)
    dat(140000,CLIENT,DNS,C,D,53001,53,dns_query(0x5678,'missing.example'))
    dat(150000,DNS,CLIENT,D,C,53,53001,dns_reply(0x5678,'missing.example'))
    # A single fictional attempt to a closed service in this dataset; not a scan.
    seg(160000,CLIENT,REMOTE,C,G,50001,443,9000,0,2)
    seg(180000,REMOTE,CLIENT,G,C,443,50001,0,9001,0x14)
    path.parent.mkdir(parents=True,exist_ok=True)
    with path.open('wb') as f:
        f.write(struct.pack('<IHHIIII',0xa1b2c3d4,2,4,0,0,65535,1))
        for ts,data in frames:
            f.write(struct.pack('<IIII',1700000000+ts//1000000,ts%1000000,len(data),len(data))+data)
    print('Wrote',path.name,len(frames),'synthetic packets;',len(request),'request bytes,',len(response),'response bytes; no packets sent.')
if __name__=='__main__':build(ROOT/'captures'/'perimeter-eth0-mirror.pcap')
