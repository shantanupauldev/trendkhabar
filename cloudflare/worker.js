import { Container } from '@cloudflare/containers'

export class Newsroom extends Container {
  defaultPort = 3000
  sleepAfter = '10m'
  enableInternet = true
  envVars = Object.fromEntries([
    'DATABASE_URL', 'NEON_AUTH_BASE_URL', 'NEON_AUTH_JWKS_URL',
    'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_ENDPOINT_URL_S3', 'AWS_REGION',
  ].filter(key => typeof this.env[key] === 'string').map(key => [key, this.env[key]]))
}

export default {
  fetch(request, env) {
    return env.APP.getByName('trendkhabar').fetch(request)
  },
}
