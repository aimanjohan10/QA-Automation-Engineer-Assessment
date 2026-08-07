import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    smoke_load: {
      executor: 'constant-vus',
      vus: Number(__ENV.VUS || 5),
      duration: __ENV.DURATION || '15s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500'],
    checks: ['rate>0.99'],
  },
};

const baseUrl = __ENV.BASE_URL || 'http://127.0.0.1:3001';

export default function () {
  const health = http.get(`${baseUrl}/api/health`, { tags: { endpoint: 'health' } });
  check(health, {
    'health returns 200': (response) => response.status === 200,
    'health contract is valid': (response) => response.json('status') === 'ok',
  });

  const movies = http.get(`${baseUrl}/api/movies`, { tags: { endpoint: 'movies' } });
  check(movies, {
    'movies returns 200': (response) => response.status === 200,
    'movies are available': (response) => response.json('count') > 0,
  });
  sleep(1);
}
