import unittest
import random
import ipaddress as ip
from network_workbench import *
class WorkbenchTests(unittest.TestCase):
    def test_delay(self):
        d=delay(1500,100,100,2,.4,.1)
        self.assertAlmostEqual(d['one_way_ms'],1.74)
        self.assertEqual(bdp(100,40),500000)
        with self.assertRaises(ValueError):delay(1500,0,1,1,0,0)
    def test_vlsm(self):
        a=allocate('10.20.0.0/24',REQ)
        self.assertEqual([x['cidr'] for x in a],['10.20.0.0/25','10.20.0.128/26','10.20.0.192/27','10.20.0.224/28','10.20.0.240/30'])
        self.assertEqual(sum(x['allocated'] for x in a),244)
        for i,v in enumerate(a):
            net=ip.ip_network(v['cidr']); self.assertTrue(net.subnet_of(ip.ip_network('10.20.0.0/24')))
            self.assertGreaterEqual(v['usable'],v['requested'])
            for prev in a[:i]:self.assertFalse(net.overlaps(ip.ip_network(prev['cidr'])))
        with self.assertRaises(ValueError):allocate('10.20.0.0/30',[('too large',3)])
    def test_random_subnet(self):
        rng=random.Random(27)
        for i in range(120):
            req=[(str(j),rng.randint(1,100)) for j in range(rng.randint(1,12))]
            a=allocate('10.42.0.0/16',req)
            nets=[ip.ip_network(x['cidr']) for x in a]
            for j,v in enumerate(a):
                self.assertGreaterEqual(v['usable'],v['requested'])
                self.assertTrue(nets[j].subnet_of(ip.ip_network('10.42.0.0/16')))
                self.assertTrue(all(not nets[j].overlaps(x) for x in nets[:j]))
    def test_routes(self):
        self.assertEqual(lpm('10.20.18.45',ROUTES)[0]['next_hop'],'specific')
        self.assertIsNone(lpm('192.0.2.7',[]))
        self.assertEqual(shortest(EDGES,'A','D'),{'cost':5,'path':['A','B','C','D']})
        self.assertEqual(shortest([e for e in EDGES if set(e[:2])!={'B','C'}],'A','D'),{'cost':7,'path':['A','C','D']})
    def test_queue(self):
        a=queue([2,5,1,0,0],4,2)
        self.assertEqual(a['drop'],1)
        self.assertEqual(a['sent'],7)
        for r in a['steps']:self.assertLessEqual(r['queued'],4)
        self.assertAlmostEqual(confusion(36,9,4,951)['precision'],.8)
        self.assertAlmostEqual(confusion(36,9,4,951)['recall'],.9)
if __name__=='__main__':unittest.main(verbosity=2)
