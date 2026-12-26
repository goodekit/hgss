import { Redis } from '@upstash/redis'

let retryAt = 0

// Keep a failed Upstash endpoint off the critical path between probes.
export async function withRedis<T>(run: (client: Redis) => Promise<T>): Promise<T | undefined> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token || Date.now() < retryAt) return
  try {
    const client = new Redis({ url, token, retry: false, signal: AbortSignal.timeout(2000) })
    return await run(client)
  } catch {
    retryAt = Date.now() + 30000
    console.warn('Upstash unavailable. Retrying in 30 seconds.')
  }
}
