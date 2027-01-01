#!/usr/bin/env python3
"""Deterministic independent invariant tests, no external dependencies."""
import unittest, random
from os_workbench import Job, schedule, replace_pages, process_queue, translate

class WorkbenchTests(unittest.TestCase):
    def test_random_scheduling_invariants(self):
        rng=random.Random(2601)
        for i in range(25):
            jobs=[Job(str(k),rng.randrange(0,7),rng.randrange(1,7),rng.randrange(1,4)) for k in range(rng.randrange(1,7))]
            for algo in ('fcfs','sjf','srtf','priority','rr'):
                with self.subTest(jobs=jobs,algorithm=algo):
                    x=schedule(jobs,algo);trace=[n for n,a,b in x['timeline'] for _ in range(a,b)]
                    self.assertEqual(len(trace),x['total'])
                    for j in jobs:
                        self.assertEqual(trace.count(j.name),j.burst)
                        self.assertGreaterEqual(trace.index(j.name),j.arrival)
                    for r in x['rows']:
                        self.assertEqual(r['turnaround'],r['waiting']+r['burst'])
                        self.assertGreaterEqual(r['response'],0)
                        self.assertGreaterEqual(r['waiting'],0)
    def test_stable_ties(self):
        for a in ('fcfs','sjf','srtf','priority','rr'):
            x=schedule([Job('first',0,1,1),Job('second',0,1,1)],a)
            self.assertEqual(x['timeline'],[['first',0,1],['second',1,2]])
    def test_pages(self):
        for policy in ('fifo','lru','optimal','clock'):
            x=replace_pages([4,4,4],1,policy);self.assertEqual(x['faults'],1)
            x=replace_pages([],1,policy);self.assertEqual(x['faults'],0)
            x=replace_pages([1,2,3,4,1,2],4,policy);self.assertEqual(x['faults'],4)
            x=replace_pages([1,2,3,4,5],2,policy)
            self.assertTrue(all(len(r['frames'])<=2 for r in x['trace']))
            self.assertEqual(x['faults']+x['hits'],5)
    def test_invalid(self):
        for bad in ([Job('bad',0,0)],[Job('bad',-1,2)],[]):
            with self.assertRaises(ValueError):schedule(bad,'rr')
        with self.assertRaises(ValueError):replace_pages([1],0,'fifo')
        with self.assertRaises(ValueError):translate(5,3,{})
        with self.assertRaises(ValueError):process_queue(-1,[1],1)
    def test_queue(self):
        a=process_queue(2,[3,0],1)
        self.assertEqual((a['accepted'],a['rejected'],a['completed'],a['queued']),(2,1,2,0))
        for cap in range(0,5):
            x=process_queue(cap,[3,1,0,4,5,0],2)
            self.assertTrue(all(0<=r['queued']<=cap for r in x['trace']))
            self.assertEqual(x['accepted'],x['completed']+x['queued'])

if __name__=='__main__':unittest.main(verbosity=2)
