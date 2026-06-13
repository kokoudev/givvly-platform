#!/usr/bin/env node

/*
|--------------------------------------------------------------------------
| Development server entry point
|--------------------------------------------------------------------------
*/

import 'reflect-metadata'
import { Ignitor, prettyPrintError } from '@adonisjs/core'

await new Ignitor(import.meta.url, {
  environment: 'dev'
})
  .tap((app) => {
    app.booting(async () => {
      await import('#start/env')
    })
  })
  .ace()
  .serve()
  .catch((error) => {
    prettyPrintError({ error })
    process.exit(1)
  })
