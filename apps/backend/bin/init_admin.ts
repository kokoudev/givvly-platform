/**
 * Script d'initialisation du compte administrateur par défaut
 * À exécuter au premier démarrage du backend
 */

import 'reflect-metadata'
import { Ignitor, prettyPrintError } from '@adonisjs/core'
import AdminPasswordRotationService from '#services/admin_password_rotation_service'

try {
  const ignitor = new Ignitor(import.meta.url)
    .tap((app) => {
      app.booting(async () => {
        await import('#start/env')
      })
    })
    .ace()
    .run()

  // Attendre que l'app soit prête
  setTimeout(async () => {
    console.log('🚀 Initialisation du compte admin...')
    await AdminPasswordRotationService.initializeDefaultAdmin()
    console.log('✅ Initialisation terminée!')
    process.exit(0)
  }, 2000)

} catch (error) {
  prettyPrintError({ error })
  process.exit(1)
}
