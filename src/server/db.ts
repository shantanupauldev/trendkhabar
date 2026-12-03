import { neon } from '@neondatabase/serverless'

let client: ReturnType<typeof neon> | undefined

export function sql() {
  if (!client) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is not set')
    client = neon(url)
  }
  return client
}

export async function query(text: string, params: unknown[] = []) {
  return (await sql().query(text, params)) as Record<string, any>[]
}

export function mediaUrl(key: string | null | undefined) {
  if (!key) return null
  if (/^https?:\/\//.test(key)) return key
  return `${process.env.AWS_ENDPOINT_URL_S3}/media/${key}`
}
