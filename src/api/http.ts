import { ApiError } from './errors.ts'

export const REQUEST_TIMEOUT_MS = 6000

/** GET a JSON document with a time limit, turning every failure into an ApiError. */
export async function fetchJson(url: string, signal?: AbortSignal, timeoutMs = REQUEST_TIMEOUT_MS): Promise<unknown> {
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  const cancel = () => controller.abort()
  if (signal?.aborted) cancel()
  signal?.addEventListener('abort', cancel)

  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) {
      const { status } = response
      if (status === 429) throw new ApiError('rate_limit', 'Request limit reached', status)
      if (status === 400 || status === 404) throw new ApiError('no_match', 'Nothing matches this request', status)
      throw new ApiError('server', `The source answered ${status}`, status)
    }
    try {
      return await response.json()
    } catch (error) {
      if (controller.signal.aborted) throw error
      throw new ApiError('bad_data', 'The source sent an unreadable answer')
    }
  } catch (error) {
    // The caller gave up: not the source's fault, let the abort travel up.
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    if (error instanceof ApiError) throw error
    if (timedOut) throw new ApiError('timeout', 'The source took too long to answer')
    throw new ApiError('network', 'The source could not be reached')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', cancel)
  }
}
