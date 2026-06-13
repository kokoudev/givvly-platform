import { HttpContext } from '@adonisjs/core/http'
import User from '#models/User'
import KycDocument from '#models/KycDocument'
import fs from 'fs/promises'
import path from 'path'
import mail from '@adonisjs/mail/services/main'
import { DateTime } from 'luxon'

export default class KycController {
  /**
   * Get current user's KYC status
   */
  public async getMyKyc({ response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    
    // Get KYC document from kyc_documents table
    const kycDocument = await KycDocument.query()
      .where('userId', user.id)
      .orderBy('createdAt', 'desc')
      .first()
    
    if (!kycDocument) {
      return response.ok({
        status: 'not_started',
        verifiedAt: null,
        documentUrl: null,
        rejectionReason: null,
      })
    }
    
    return response.ok({
      status: kycDocument.status,
      verifiedAt: kycDocument.reviewedAt,
      documentUrl: kycDocument.idCardFrontUrl,
      rejectionReason: kycDocument.rejectionReason,
    })
  }

  /**
   * Upload KYC document
   */
  public async store({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    
    const idCardFront = request.file('idCardFront')
    const idCardBack = request.file('idCardBack')
    const selfie = request.file('selfie')
    const idCardType = request.input('idCardType')
    const idCardNumber = request.input('idCardNumber')
    const fullNameOnDocument = request.input('fullNameOnDocument')
    const dateOfBirth = request.input('dateOfBirth')

    if (!idCardFront) {
      return response.badRequest({ error: 'ID card front is required' })
    }

    // Validate file types
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
    const filesToValidate = [idCardFront, idCardBack, selfie].filter(Boolean)
    
    for (const file of filesToValidate) {
      if (!allowedTypes.includes(file!.type || '')) {
        return response.badRequest({ 
          error: 'Only JPG, PNG, GIF, and PDF files are allowed' 
        })
      }

      // Validate file size (max 5MB)
      if (file!.size && file!.size > 5 * 1024 * 1024) {
        return response.badRequest({ 
          error: 'File size must not exceed 5MB' 
        })
      }
    }

    try {
      // Create uploads directory if it doesn't exist
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'kyc')
      await fs.mkdir(uploadsDir, { recursive: true })

      // Upload files
      const idCardFrontUrl = `/uploads/kyc/${user.id}-front-${Date.now()}-${idCardFront.clientName}`
      await idCardFront.move(uploadsDir, {
        name: `${user.id}-front-${Date.now()}-${idCardFront.clientName}`,
      })

      let idCardBackUrl: string | null = null
      if (idCardBack) {
        idCardBackUrl = `/uploads/kyc/${user.id}-back-${Date.now()}-${idCardBack.clientName}`
        await idCardBack.move(uploadsDir, {
          name: `${user.id}-back-${Date.now()}-${idCardBack.clientName}`,
        })
      }

      let selfieUrl: string | null = null
      if (selfie) {
        selfieUrl = `/uploads/kyc/${user.id}-selfie-${Date.now()}-${selfie.clientName}`
        await selfie.move(uploadsDir, {
          name: `${user.id}-selfie-${Date.now()}-${selfie.clientName}`,
        })
      }

      // Create KYC document record
      const kycDocument = await KycDocument.create({
        userId: user.id,
        idCardFrontUrl,
        idCardBackUrl,
        selfieUrl,
        idCardType: idCardType || null,
        idCardNumber: idCardNumber || null,
        fullNameOnDocument: fullNameOnDocument || null,
        dateOfBirth: dateOfBirth || null,
        status: 'PENDING',
        submittedAt: new Date(),
      })

      // Update user KYC status to pending
      user.kycStatus = 'PENDING'
      await user.save()

      return response.created({
        message: 'KYC document submitted successfully. Your documents will be reviewed within 1-2 days.',
        status: 'pending',
        kycDocumentId: kycDocument.id,
      })
    } catch (error: any) {
      return response.internalServerError({
        error: 'Failed to upload KYC document',
        details: error.message,
      })
    }
  }

  /**
   * Get user's KYC details (admin only)
   */
  public async show({ params, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    
    // Check if admin
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN' && user.role !== 'admin' && user.role !== 'super_admin') {
      return response.forbidden({ error: 'Unauthorized' })
    }

    const targetUser = await User.findOrFail(params.id)
    
    // Get KYC document from kyc_documents table
    const kycDocument = await KycDocument.query()
      .where('userId', targetUser.id)
      .orderBy('createdAt', 'desc')
      .first()
    
    return response.ok({
      userId: targetUser.id,
      email: targetUser.email,
      name: `${targetUser.firstName} ${targetUser.lastName}`,
      status: kycDocument?.status || 'not_started',
      documentUrl: kycDocument?.idCardFrontUrl,
      documentBackUrl: kycDocument?.idCardBackUrl,
      selfieUrl: kycDocument?.selfieUrl,
      verifiedAt: kycDocument?.reviewedAt,
      rejectionReason: kycDocument?.rejectionReason,
      idCardType: kycDocument?.idCardType,
      idCardNumber: kycDocument?.idCardNumber,
    })
  }

  /**
   * Approve KYC (admin only)
   */
  public async approve({ params, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    
    // Check if admin
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN' && user.role !== 'admin' && user.role !== 'super_admin') {
      return response.forbidden({ error: 'Unauthorized' })
    }

    const targetUser = await User.findOrFail(params.id)
    
    // Get KYC document
    const kycDocument = await KycDocument.query()
      .where('userId', targetUser.id)
      .orderBy('createdAt', 'desc')
      .first()
    
    if (!kycDocument) {
      return response.notFound({ error: 'KYC document not found' })
    }

    // Update KYC document status
    kycDocument.status = 'VERIFIED'
    kycDocument.reviewedAt = DateTime.now()
    kycDocument.rejectionReason = null
    await kycDocument.save()

    // Update user KYC status
    targetUser.kycStatus = 'VERIFIED'
    await targetUser.save()

    // Send email notification
    try {
      await mail.send((message) => {
        message
          .subject('✅ Votre identité a été vérifiée - GIVVLY')
          .from('noreply@givvly.com', 'GIVVLY')
          .to(targetUser.email)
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
                  <p>Bonjour ${targetUser.firstName},</p>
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
      })
    } catch (error) {
      console.error('Failed to send email:', error)
      // Continue even if email fails
    }

    return response.ok({
      message: 'KYC approved successfully',
      userId: targetUser.id,
      status: 'VERIFIED',
    })
  }

  /**
   * Reject KYC (admin only)
   */
  public async reject({ params, request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    
    // Check if admin
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN' && user.role !== 'admin' && user.role !== 'super_admin') {
      return response.forbidden({ error: 'Unauthorized' })
    }

    const targetUser = await User.findOrFail(params.id)
    const rejectionReason = request.input('rejectionReason', 'Documents invalides ou incomplets')
    
    // Get KYC document
    const kycDocument = await KycDocument.query()
      .where('userId', targetUser.id)
      .orderBy('createdAt', 'desc')
      .first()
    
    if (!kycDocument) {
      return response.notFound({ error: 'KYC document not found' })
    }

    // Update KYC document status
    kycDocument.status = 'REJECTED'
    kycDocument.reviewedAt = DateTime.now()
    kycDocument.rejectionReason = rejectionReason
    await kycDocument.save()

    // Update user KYC status
    targetUser.kycStatus = 'REJECTED'
    await targetUser.save()

    return response.ok({
      message: 'KYC rejected successfully',
      userId: targetUser.id,
      status: 'REJECTED',
      rejectionReason,
    })
  }
}
