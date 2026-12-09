import { setTimeout } from 'node:timers/promises'
import { describe, expect, it, vi } from 'vitest'
import { retryInstall } from '../../../scripts/smoke/retry-install.mjs'

vi.mock('node:timers/promises', () => ({
  setTimeout: vi.fn(async () => {}),
}))

describe('fresh-install smoke retries', () => {
  it('gives a late transitive publication three minutes to arrive', async () => {
    vi.mocked(setTimeout).mockClear()
    const missingVersion = new Error('No matching version found')
    const install = vi.fn<(retry: boolean) => void>()
      .mockImplementationOnce(() => { throw missingVersion })
      .mockImplementationOnce(() => { throw missingVersion })
      .mockImplementationOnce(() => { throw missingVersion })
    const reset = vi.fn()

    await retryInstall({
      install,
      reset,
      log: vi.fn(),
    })

    expect(install.mock.calls).toEqual([
      [false],
      [true],
      [true],
      [true],
    ])
    expect(vi.mocked(setTimeout).mock.calls).toEqual([
      [60_000],
      [60_000],
      [60_000],
    ])
    expect(reset).toHaveBeenCalledTimes(3)
  })

  it('fails after exhausting the retries if the dependency stays unavailable', async () => {
    const missingVersion = new Error('No matching version found')
    const install = vi.fn(() => {
      throw missingVersion
    })
    const reset = vi.fn()

    await expect(retryInstall({
      install,
      reset,
      log: vi.fn(),
    })).rejects.toBe(missingVersion)

    expect(install).toHaveBeenCalledTimes(4)
    expect(reset).toHaveBeenCalledTimes(3)
  })
})
