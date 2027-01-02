// Optional supplemental k6 benchmark. Only use the supplied disposable localhost service.
// It never reads a user-provided target URL; do not change this to staging or production.
import http from 'k6/http';
import { check } from 'k6';
export const options = {
  scenarios: { local: { executor: 'shared-iterations', vus: 2, iterations: 20, maxDuration: '20s' } },
  thresholds: {checks: ['rate==1'], http_req_failed: ['rate==0']},
};
export default function () {
  const key = 'k6-' + __VU + '-' + __ITER;
  const r = http.post('http://127.0.0.1:8765/sessions', JSON.stringify({topic:'design'}), {
    headers: {'Content-Type':'application/json', 'Idempotency-Key':key}, timeout:'3s'
  });
  check(r, {'first create or valid replay': x => x.status===201 || x.status===200});
}
