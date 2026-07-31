export class CreateReactStackError extends Error {
  readonly cause?: unknown

  constructor(message: string, options?: { cause?: unknown }) {
    super(message)
    this.name = 'CreateReactStackError'
    this.cause = options?.cause
  }
}

export function formatError(error: unknown): string {
  if (error instanceof CreateReactStackError) {
    return error.message
  }
  if (error instanceof Error) {
    return error.message
  }
  return String(error)
}
