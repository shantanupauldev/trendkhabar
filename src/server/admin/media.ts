import { createServerFn } from '@tanstack/react-start'
import { Files } from 'files-sdk'
import { neon as neonStorage } from 'files-sdk/neon'
import { requireStaff } from '../admin-auth'
import { mediaUrl } from '../db'

let files: Files | undefined
export const media = () => (files ??= new Files({ adapter: neonStorage({ bucket: 'media' }) }))

const MAX_UPLOAD = 8 * 1024 * 1024
const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
}

export const adminUpload = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error('Expected form data')
    const file = input.get('file')
    if (!(file instanceof File)) throw new Error('No file')
    return { token: String(input.get('token') ?? ''), file }
  })
  .handler(async ({ data }) => {
    await requireStaff(data.token)
    const ext = IMAGE_TYPES[data.file.type]
    if (!ext) throw new Error('Only JPG, PNG, WebP, GIF or AVIF images are allowed')
    if (data.file.size > MAX_UPLOAD) throw new Error('Image must be 8 MB or smaller')
    const now = new Date()
    const key = `articles/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${crypto.randomUUID()}.${ext}`
    await media().upload(key, new Uint8Array(await data.file.arrayBuffer()), {
      contentType: data.file.type,
      cacheControl: 'public, max-age=31536000, immutable',
    })
    return { key, url: mediaUrl(key)! }
  })
