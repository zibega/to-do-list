import { instance } from './instance';

describe('axios instance', () => {
  it('is configured with credentials, timeout and json content-type', () => {
    expect(instance.defaults.withCredentials).toBe(true);
    expect(instance.defaults.timeout).toBe(10000);
    expect(instance.defaults.headers['Content-Type']).toBe('application/json');
  });
});