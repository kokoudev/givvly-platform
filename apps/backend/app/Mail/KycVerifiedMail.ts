import { BaseMail } from '@adonisjs/mail'

export default class KycVerifiedMail extends BaseMail {
  constructor(private user: { firstName: string; email: string }) {
    super()
  }

  prepare() {
    this.message
      .subject('✅ Votre identité a été vérifiée - GIVVLY')
      .from('noreply@givvly.com', 'GIVVLY')
      .to(this.user.email)
      .html(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1e3a8a 0%, #d97706 100%); padding: 30px; text-align: center; color: white; }
            .content { background: #f9fafb; padding: 30px; border-radius: 10px; margin-top: 20px; }
            .button { display: inline-block; padding: 12px 30px; background: #d97706; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ KYC Vérifié</h1>
            </div>
            <div class="content">
              <p>Bonjour ${this.user.firstName},</p>
              <p>Nous avons le plaisir de vous informer que votre identité a été vérifiée avec succès.</p>
              <p>Vous pouvez maintenant:</p>
              <ul>
                <li>✅ Créer des campagnes de crowdfunding</li>
                <li>✅ Effectuer des retraits de fonds</li>
                <li>✅ Accéder à toutes les fonctionnalités premium</li>
              </ul>
              <a href="http://localhost:5173/campaigns/create" class="button">Créer une campagne</a>
              <p style="margin-top: 30px;">Si vous avez des questions, n'hésitez pas à nous contacter.</p>
              <p>Cordialement,<br>L'équipe GIVVLY</p>
            </div>
            <div class="footer">
              <p>© 2024 GIVVLY. Tous droits réservés.</p>
            </div>
          </div>
        </body>
        </html>
      `)
  }
}
