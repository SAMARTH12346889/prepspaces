"""Read fictional CSV logs and produce evidence summaries; no networking or external dependencies."""
import argparse,csv,json
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
def review(path):
    with path.open(newline='',encoding='utf-8') as f: rows=list(csv.DictReader(f))
    counts=Counter(r['result'] for r in rows)
    timeouts=[{k:r[k] for k in ('timestamp_utc','src_role','dst_role','observed')} for r in rows if r['observed'].endswith('_timeout')]
    denials=[{k:r[k] for k in ('timestamp_utc','src_role','dst_role','service')} for r in rows if r['result']=='DENY']
    return {'events':len(rows),'decisions':dict(counts),'timeouts':timeouts,'denials':denials,'note':'synthetic logs; a denial is not itself evidence of malicious activity; temporal correlation is not proof of causation'}
def main():
    p=argparse.ArgumentParser();p.add_argument('file',nargs='?',type=Path,default=ROOT/'captures'/'triage-events.csv');a=p.parse_args();print(json.dumps(review(a.file),indent=2))
if __name__=='__main__':main()
