"""Minimal parser for this synthetic Ethernet/IPv4 teaching file, not a general security dissector."""
import argparse, struct, ipaddress, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
def checksum_valid(b):
    if len(b)%2:b+=b'\0'
    total=sum(int.from_bytes(b[i:i+2],'big') for i in range(0,len(b),2))
    while total>65535: total=(total&65535)+(total>>16)
    return total==65535
def addr(b):return str(ipaddress.IPv4Address(b))
def read_name(b,offset):
    parts=[]
    while True:
        length=b[offset];offset+=1
        if length==0:return '.'.join(parts),offset
        if length>63:raise ValueError('unexpected compressed question')
        parts.append(b[offset:offset+length].decode('ascii'));offset+=length
def parse(path):
    data=path.read_bytes();magic,maj,minr,_,_,snap,link=struct.unpack_from('<IHHIIII',data)
    assert (magic,maj,minr,link)==(0xa1b2c3d4,2,4,1)
    pos=24;num=0;rows=[];first=None;stream={}
    while pos<len(data):
        sec,usec,inc,orig=struct.unpack_from('<IIII',data,pos);pos+=16
        f=data[pos:pos+inc];pos+=inc;assert inc==orig==len(f)
        num+=1;ts=sec+usec/1e6
        if first is None:first=ts
        elapsed=round((ts-first)*1000,3);typ=int.from_bytes(f[12:14],'big')
        if typ==0x806:
            op=int.from_bytes(f[20:22],'big');src=addr(f[28:32]);dst=addr(f[38:42]);summary='request' if op==1 else 'reply';proto='ARP'
        else:
            assert typ==0x800
            ip=f[14:];ihl=(ip[0]&15)*4;total=int.from_bytes(ip[2:4],'big');proto_num=ip[9];src=addr(ip[12:16]);dst=addr(ip[16:20]);assert checksum_valid(ip[:ihl]);payload=ip[ihl:total]
            pseudo=ip[12:20]+struct.pack('!BBH',0,proto_num,len(payload));assert checksum_valid(pseudo+payload)
            sp,dp=struct.unpack_from('!HH',payload)
            if proto_num==17:
                assert int.from_bytes(payload[4:6],'big')==len(payload)
                d=payload[8:];txid,flags,qd,an,ns,ar=struct.unpack_from('!HHHHHH',d);name,qend=read_name(d,12)
                proto='DNS';summary=f'{sp}>{dp} id=0x{txid:04x} '+('response' if flags&0x8000 else 'query')+f' {name} rcode={flags&15} answers={an}'
                if an:
                    rr=qend+4
                    assert d[rr:rr+2]==b'\xc0\x0c'
                    rtype,rclass,ttl,rdlen=struct.unpack_from('!HHIH',d,rr+2)
                    assert (rtype,rclass,rdlen)==(1,1,4)
                    summary+=f' A={addr(d[rr+12:rr+16])} TTL={ttl}s'
            elif proto_num==6:
                seq,ack=struct.unpack_from('!II',payload,4);off=(payload[12]>>4)*4;flags=payload[13];body=payload[off:]
                fl=','.join(k for bit,k in [(2,'SYN'),(16,'ACK'),(8,'PSH'),(1,'FIN'),(4,'RST')] if flags&bit)
                proto='TCP';summary=f'{sp}>{dp} {fl} seq={seq} ack={ack} len={len(body)}'
                if body:
                    summary+=' '+body.split(b'\r\n')[0].decode('ascii')
                    stream[(src,sp,dst,dp)]=body
            else:raise ValueError('unknown protocol')
        rows.append({'n':num,'ms':elapsed,'source':src,'destination':dst,'protocol':proto,'summary':summary,'bytes':len(f)})
    assert pos==len(data);return rows,stream
def main():
    p=argparse.ArgumentParser();p.add_argument('file',nargs='?',type=Path,default=ROOT/'captures'/'perimeter-eth0-mirror.pcap');a=p.parse_args()
    rows,stream=parse(a.file)
    print('Synthetic teaching PCAP:',a.file.name)
    print('SHA256:',hashlib.sha256(a.file.read_bytes()).hexdigest())
    print(' No  Time(ms) Source          Destination     Proto  Decoded fields (absolute TCP sequence numbers)')
    for r in rows:print(f"{r['n']:3} {r['ms']:9.3f} {r['source']:15} {r['destination']:15} {r['protocol']:5}  {r['summary']}")
    print('PASS: parsed',len(rows),'frames; IPv4 and TCP/UDP checksums validated.')
if __name__=='__main__':main()
