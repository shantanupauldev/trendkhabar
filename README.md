
## Deploy on Cloudflare Containers

This deployment runs the Node SSR server and serves its client assets from the same container. It uses one on-demand instance and the existing Neon database, auth service and media bucket. Use a Cloudflare account with Containers enabled and a running Docker engine.

1. From the repository root, run `npm ci` and `npm install --prefix cloudflare`.
2. Set `PUBLIC_NEON_AUTH_URL` in the build environment (or the local Rsbuild environment file). The browser bundle uses this public auth URL. Use the intended production Neon branch and apply the database schema before serving traffic.
3. Authenticate with `./cloudflare/node_modules/.bin/wrangler login`. From the project root, use `./cloudflare/node_modules/.bin/wrangler secret put NAME` for each production value listed below. If Wrangler prompts to create the named Worker, use the project name in wrangler.json.

   - DATABASE_URL
   - NEON_AUTH_BASE_URL
   - NEON_AUTH_JWKS_URL
   - AWS_ACCESS_KEY_ID
   - AWS_SECRET_ACCESS_KEY
   - AWS_ENDPOINT_URL_S3
   - AWS_REGION

4. Run `npm run build` and then `./cloudflare/node_modules/.bin/wrangler deploy` from the repository root. For Cloudflare Workers Builds, set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. Wrangler installs the Worker dependencies from `cloudflare/package.json` before bundling the Worker. Only the build output and npm manifests are included in the Docker build context.
5. Open the Worker URL and check the homepage, a brand image, and admin sign-in. Add the public origin to the Neon Auth trusted origins. When ready to move traffic, attach the production domain in the Worker's **Settings → Domains & Routes**. The site's canonical URLs target trendkhabar.com.
