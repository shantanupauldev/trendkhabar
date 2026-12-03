# Deploy TrendKhabar on Vercel

1. Import this repository into Vercel with the repository root as the project directory. Select Node.js 24.x. The checked-in Vercel configuration builds the app with Rsbuild, publishes its client assets and packages its server as a Node.js function.
2. Add the following project environment variables before building. Use the values for the intended Neon branch in each Vercel environment.

   | Variable | Purpose |
   | --- | --- |
   | `PUBLIC_NEON_AUTH_URL` | Public Neon Auth URL embedded in the browser bundle at build time |
   | `DATABASE_URL` | Neon database connection for the server |
   | `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL` | Server-side session verification |
   | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` | Access to the existing media bucket |

3. Confirm that the target database has the application schema and add the deployment origin to Neon Auth’s trusted origins. Deploy and check `/robots.txt`, `/brand/logo-wide.png`, a published article and admin sign-in.
4. After verifying the deployment, add `trendkhabar.com` in the Vercel project’s Domains settings and follow the DNS records Vercel provides. Add the production origin to Neon Auth. Disable any previous Cloudflare Workers Builds Git integration when retiring the old deployment.

To reproduce the deployment bundle locally, run `npm ci`, then `npm run build && node scripts/package-vercel.mjs`. The result is in `.vercel/output`.

The admin editor accepts images up to 8 MiB. Vercel’s default function request limit is 4.5 MB including form data. To support the full editor limit on an eligible plan, enable Fluid Compute, select 4 GB function memory, and set `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1` before deploying. [Vercel request body limits](https://vercel.com/docs/functions/limitations#request-body-size)
