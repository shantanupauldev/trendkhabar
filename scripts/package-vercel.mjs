import { cp, mkdir, rm, writeFile } from 'node:fs/promises'

const output = '.vercel/output'
const server = `${output}/functions/ssr.func`

await rm(output, { recursive: true, force: true })
await mkdir(server, { recursive: true })
await cp('dist/client', `${output}/static`, { recursive: true })
await cp('dist/server', server, { recursive: true })
await cp('node_modules/srvx', `${server}/node_modules/srvx`, { recursive: true })
await cp('scripts/vercel-handler.mjs', `${server}/handler.mjs`)
await writeFile(`${server}/package.json`, JSON.stringify({ type: 'module' }))
await writeFile(`${server}/.vc-config.json`, JSON.stringify({
  runtime: 'nodejs24.x',
  launcherType: 'Nodejs',
  handler: 'handler.mjs',
  supportsResponseStreaming: true,
}))
await writeFile(`${output}/config.json`, JSON.stringify({
  version: 3,
  routes: [{ handle: 'filesystem' }, { src: '/(.*)', dest: '/ssr' }],
}))
