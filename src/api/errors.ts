export type ApiErrorKind = 'network' | 'timeout' | 'rate_limit' | 'no_match' | 'server' | 'bad_data'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}
