import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 15,
  duration: '30s',
};

export default function () {
  const response = http.get('https://test.k6.io');

  check(response, {
    'status is 200': (res) => res.status === 200,
  });

  sleep(1);
}
