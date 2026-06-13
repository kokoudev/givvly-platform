import 'reflect-metadata'
import { Ignitor, prettyPrintError } from '@adonisjs/core'

/**
 * The "ace" file serves as the entry point to the CLI
 * from the application's root directory.
 */
await new Ignitor(import.meta.url)
  .tap((app) => {
    app.booting(async () => {
      await import('#start/env')
    })
  })
  .ace()
  .handle(process.argv.splice(2))
  .catch((error) => {
    prettyPrintError({ error })
    process.exit(1)
  })
