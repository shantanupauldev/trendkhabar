// Packaged alongside the Rsbuild server entry in the Vercel function.
import { toNodeHandler } from 'srvx/node'
import app from './index.js'

export default toNodeHandler(app.fetch)
