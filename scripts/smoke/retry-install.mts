import { setTimeout } from 'node:timers/promises'

interface InstallOptions {
  install: (retry: boolean) => void
  reset: () => void
  log: (message: string) => void
}

export async function retryInstall({ install, reset, log }: InstallOptions) {
  const attempts = 4
  const delaySeconds = 60
  for (let attempt = 1; ; attempt++) {
    try {
      install(attempt > 1)
      return
    }
    catch (error) {
      if (attempt === attempts)
        throw error
      log(`install failed (attempt ${attempt} of ${attempts}); retrying in ${delaySeconds}s`)
      reset()
      await setTimeout(delaySeconds * 1000)
    }
  }
}
