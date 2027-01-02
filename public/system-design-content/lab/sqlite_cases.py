"""Real SQLite experiments in a disposable in-memory DB. No external systems."""
import sqlite3,json,hashlib
def new_db():
    db=sqlite3.connect(':memory:')
    db.execute('PRAGMA foreign_keys=ON')
    db.executescript("""
CREATE TABLE documents(tenant TEXT, id TEXT, body TEXT, PRIMARY KEY(tenant,id));
CREATE TABLE events(id INTEGER PRIMARY KEY, tenant TEXT NOT NULL, created INTEGER NOT NULL, payload TEXT NOT NULL);
CREATE TABLE inventory(sku TEXT PRIMARY KEY, available INTEGER NOT NULL CHECK(available>=0));
INSERT INTO inventory VALUES ('seat',2);
CREATE TABLE orders(id INTEGER PRIMARY KEY, tenant TEXT NOT NULL, idem TEXT NOT NULL, fingerprint TEXT NOT NULL, quantity INTEGER NOT NULL, UNIQUE(tenant,idem));
CREATE TABLE outbox(event_id TEXT PRIMARY KEY, order_id INTEGER REFERENCES orders(id));
CREATE TABLE inbox(event_id TEXT PRIMARY KEY);
CREATE TABLE projection(id INTEGER PRIMARY KEY CHECK(id=1), count INTEGER NOT NULL);
INSERT INTO projection VALUES (1,0);
""")
    return db
def explain_index(db):
    db.executemany('INSERT INTO events(tenant,created,payload) VALUES(?,?,?)',
                   [(f't{i%10}',i,'example') for i in range(1000)])
    db.commit()
    query='SELECT id,created FROM events WHERE tenant=? ORDER BY created DESC LIMIT 3'
    def plan():return [r[3] for r in db.execute('EXPLAIN QUERY PLAN '+query,('t3',))]
    before=plan(); rows=db.execute(query,('t3',)).fetchall()
    db.execute('CREATE INDEX events_tenant_created ON events(tenant,created DESC)')
    after=plan();assert rows==db.execute(query,('t3',)).fetchall()
    return dict(before=before,after=after,rows=rows)
def order(db,tenant,idem,qty,simulate_rollback=False):
    if not isinstance(qty,int) or isinstance(qty,bool) or qty<=0: raise ValueError('positive integer quantity required')
    digest=hashlib.sha256(str(qty).encode()).hexdigest()
    try:
        db.execute('BEGIN IMMEDIATE')
        prior=db.execute('SELECT id,fingerprint FROM orders WHERE tenant=? AND idem=?',(tenant,idem)).fetchone()
        if prior:
            db.commit();return {'status':'replayed' if prior[1]==digest else 'conflict','id':prior[0]}
        cur=db.execute('UPDATE inventory SET available=available-? WHERE sku=? AND available>=?',(qty,'seat',qty))
        if cur.rowcount!=1: db.rollback();return {'status':'insufficient'}
        o=db.execute('INSERT INTO orders(tenant,idem,fingerprint,quantity) VALUES(?,?,?,?)',(tenant,idem,digest,qty)).lastrowid
        db.execute('INSERT INTO outbox VALUES (?,?)',(f'order-{o}',o))
        if simulate_rollback:raise RuntimeError('simulated abort before commit')
        db.commit();return {'status':'created','id':o}
    except Exception:
        db.rollback();raise
def deliver(db,id_):
    with db:
        if not db.execute('SELECT 1 FROM outbox WHERE event_id=?',(id_,)).fetchone():return 'unknown'
        cur=db.execute('INSERT OR IGNORE INTO inbox VALUES (?)',(id_,))
        if not cur.rowcount:return 'duplicate'
        db.execute('UPDATE projection SET count=count+1 WHERE id=1')
        return 'applied'
def authorized_document(db,principal_tenant,id_):
    # tenant must come from a verified principal, not a request body.
    result=db.execute('SELECT body FROM documents WHERE tenant=? AND id=?',(principal_tenant,id_)).fetchone()
    return result[0] if result else None
def run():
    db=new_db();index=explain_index(db)
    first=order(db,'tenant-a','one',1);replay=order(db,'tenant-a','one',1);conflict=order(db,'tenant-a','one',2)
    try: order(db,'tenant-a','rollback',1,True)
    except RuntimeError: pass
    after_rollback=db.execute('SELECT available FROM inventory').fetchone()[0]
    delivery=[deliver(db,'order-1'),deliver(db,'order-1')]
    with db:db.executemany('INSERT INTO documents VALUES(?,?,?)',[('tenant-a','a','A only'),('tenant-b','b','B only')])
    tenant_result={'own':authorized_document(db,'tenant-a','a'),'other':authorized_document(db,'tenant-a','b')}
    result=dict(index=index,first=first,replay=replay,conflict=conflict,available_after_rollback=after_rollback,
                outbox_rows=db.execute('SELECT COUNT(*) FROM outbox').fetchone()[0],delivery=delivery,
                projection_count=db.execute('SELECT count FROM projection').fetchone()[0],tenant_access=tenant_result)
    db.close();return result
if __name__=='__main__': print(json.dumps(run(),indent=2))
