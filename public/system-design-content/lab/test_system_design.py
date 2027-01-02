import unittest, random, math, sqlite3
import design_workbench as m
from sqlite_cases import new_db,order,deliver,run
from benchmark import run as bench
class DesignTests(unittest.TestCase):
    def test_capacity(self):
        x=m.capacity();self.assertEqual(x['daily_requests'],15000000);self.assertAlmostEqual(x['daily_gib'],286.102294921875)
        self.assertEqual(x['n_plus_one'],8);self.assertGreaterEqual(x['remaining_capacity_if_one_fails'],x['peak_rps'])
        rng=random.Random(42)
        for _ in range(100):
            d=rng.randint(1,10**6);r=rng.randint(1,200);p=rng.uniform(1,10);b=rng.randint(1,1000)
            x=m.capacity(d,r,p,tested_rps=b)
            self.assertGreaterEqual(x['remaining_capacity_if_one_fails']+1e-9,x['peak_rps'])
            self.assertLess((x['active_instances']-1)*x['instance_safe_rps'],x['peak_rps'])
    def test_waiting(self):
        self.assertEqual(m.little_law(800,.12),96);self.assertAlmostEqual(m.fanout()['at_least_one_slow'],1-.99**10)
        self.assertEqual(m.nearest_rank([10]*95+[1000]*5,.95),10)
        self.assertEqual(m.nearest_rank([10]*95+[1000]*5,.99),1000)
    def test_flow(self):
        rng=random.Random(4)
        for _ in range(100):
            a=[rng.randrange(0,10) for _ in range(10)]
            q=m.queue_model(a,rng.randrange(1,9),rng.randrange(1,5))
            self.assertEqual(q['arrived'],q['completed']+q['rejected']+q['remaining'])
        self.assertEqual(m.queue_model()['rejected'],1)
        self.assertEqual(m.bucket()['accepted'],6)
    def test_distributed_models(self):
        self.assertEqual(m.cache_race()['conditional_cached_version'],2)
        self.assertEqual(m.sharding()['ring_moved'],270)
        self.assertTrue(m.sharding()['all_ring_moves_to_new'])
        self.assertEqual(m.quorum()['min_intersection'],1)
        self.assertEqual(m.quorum(5,2,3)['min_intersection'],0)
        self.assertFalse(m.fencing()[-1]['accepted'])
        self.assertEqual(m.retries()['attempts'],2)
    def test_metrics(self):
        self.assertEqual(m.recovery()['observed_rto_s'],45)
        self.assertEqual(m.slo()['burn_rate'],3.5)
        self.assertEqual(m.retrieval()['recall_at_k'],.5)
        self.assertEqual(m.inference()['kv_gib_for_16_sequences'],2)
        self.assertEqual(m.realtime()['payload_mbit_s'],128)
        self.assertAlmostEqual(m.storage()['retained_tib'],45.7763671875)
    def test_sqlite(self):
        x=run();self.assertIn('INDEX',x['index']['after'][0]);self.assertEqual(x['outbox_rows'],1);self.assertEqual(x['projection_count'],1)
        self.assertIsNone(x['tenant_access']['other'])
        db=new_db()
        self.assertEqual(order(db,'a','x',2)['status'],'created')
        self.assertEqual(order(db,'a','y',1)['status'],'insufficient')
        self.assertEqual(deliver(db,'unknown'),'unknown')
        self.assertEqual(order(db,'a','x',2)['status'],'replayed')
        db.close()
    def test_loopback(self):
        x=bench();self.assertEqual(x['load']['http_201'],40)
        self.assertEqual(x['fault']['state_after_restart'],'COMPLETED')
        self.assertEqual(x['fault']['outbox_rows'],1)
if __name__=='__main__':unittest.main()
