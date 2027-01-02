"""Regression tests for the offline PCAP. No network connections are made."""
import hashlib
from pathlib import Path
import tempfile
import unittest
from build_teaching_capture import build
from inspect_capture import parse

ROOT = Path(__file__).resolve().parent.parent
CAPTURE = ROOT / 'captures' / 'perimeter-eth0-mirror.pcap'

class CaptureTests(unittest.TestCase):
    def test_file_identity(self):
        self.assertEqual(hashlib.sha256(CAPTURE.read_bytes()).hexdigest(),
                         '6b2c4df784393f062dd788d5e7d57bb8d2bcf3852f098c5560d618e0155ea366')
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'test.pcap'
            build(path)
            self.assertEqual(path.read_bytes(), CAPTURE.read_bytes())

    def test_dns_tcp_and_http(self):
        rows, streams = parse(CAPTURE)
        self.assertEqual(len(rows), 19)
        for n, text in {4:'A=198.51.100.20 TTL=120s', 5:'SYN seq=1000 ack=0',
                        6:'SYN,ACK seq=7000 ack=1001', 7:'ACK seq=1001 ack=7001',
                        8:'seq=1001 ack=7001 len=62', 9:'ack=1063',
                        10:'seq=7001 ack=1063 len=60', 11:'ack=7061',
                        17:'rcode=3 answers=0', 19:'ACK,RST'}.items():
            self.assertIn(text, rows[n-1]['summary'])
        self.assertIn(b'GET /health HTTP/1.1', streams[('192.0.2.10',50000,'198.51.100.20',80)])
        self.assertIn(b'HTTP/1.1 200 OK', streams[('198.51.100.20',80,'192.0.2.10',50000)])

if __name__ == '__main__':
    unittest.main()
