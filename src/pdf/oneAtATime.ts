/** A queue: each job starts once the one before it has settled. */
export function oneAtATime() {
  let last: Promise<unknown> = Promise.resolve()
  return <T>(job: () => Promise<T>): Promise<T> => {
    const result = last.then(job)
    last = result.catch(() => {})
    return result
  }
}
