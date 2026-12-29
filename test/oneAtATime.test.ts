import { expect, it } from 'vitest'
import { oneAtATime } from '../src/pdf/oneAtATime'

const tick = () => new Promise(resolve => setTimeout(resolve))

it('starts a job only when the previous one is done', async () => {
  const run = oneAtATime()
  const log: string[] = []
  const job = (name: string) => async () => {
    log.push(`${name} start`)
    await tick()
    log.push(`${name} end`)
    return name
  }
  expect(await Promise.all([run(job('a')), run(job('b'))])).toEqual(['a', 'b'])
  expect(log).toEqual(['a start', 'a end', 'b start', 'b end'])
})

it('carries on after a job fails', async () => {
  const run = oneAtATime()
  const failed = run(async () => { throw new Error('broken page') })
  const next = run(async () => 'fine')
  await expect(failed).rejects.toThrow('broken page')
  expect(await next).toBe('fine')
})
