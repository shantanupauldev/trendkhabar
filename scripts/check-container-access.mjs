// Local Wrangler sessions may use OAuth instead of a build token.
const { CLOUDFLARE_API_TOKEN: token, CLOUDFLARE_ACCOUNT_ID: account } = process.env
if (token && /^[a-f0-9]{32}$/i.test(account ?? '')) {
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/containers/me`,
    { headers: { Authorization: `Bearer ${token}` }, redirect: 'error' },
  )
  const payload = await response.json().catch(() => null)
  if (!response.ok || payload?.success === false) {
    const codes = (payload?.errors ?? []).map(error => error.code).filter(Number.isInteger)
    console.error(`Containers access check failed: HTTP ${response.status}; API codes: ${codes.join(', ') || 'none'}; Ray ID: ${response.headers.get('cf-ray') ?? 'unavailable'}`)
    process.exitCode = 1
  }
} else {
  console.info('Containers access check skipped: build token or account ID unavailable.')
}
