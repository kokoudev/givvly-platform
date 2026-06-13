import { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'

export default class PremiumController {
  /**
   * Payer l'abonnement premium (5000 FCFA)
   */
  public async subscribe({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()

    // En conditions réelles, on appelle l'API de GeniusPay / MoneyFusion ici
    // pour facturer 5000 FCFA. Pour l'instant on simule le succès du paiement.
    
    // ... Logique de paiement externe ...

    user.isPremium = true
    await user.save()

    return response.ok({
      message: 'Félicitations ! Vous êtes désormais Premium. Vos frais de retrait sont réduits à 2.5% et traités en 1 jour ouvré.',
      user: {
        id: user.id,
        isPremium: user.isPremium
      }
    })
  }
}
