import { HttpContext } from '@adonisjs/core/http'
import Withdrawal from '#models/Withdrawal'
import User from '#models/User'
import KycDocument from '#models/KycDocument'
import { DateTime } from 'luxon'

export default class WithdrawalsController {
  /**
   * List withdrawals for authenticated user
   */
  public async index({ response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const withdrawals = await Withdrawal.query()
      .where('creator_id', user.id)
      .orderBy('requested_at', 'desc')
    return response.ok({ withdrawals })
  }

  /**
   * Step 1: Request withdrawal with email verification
   * User enters email and receives verification code
   */
  public async requestWithdrawal({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()

    // Check KYC status - MUST be verified
    if (user.kycStatus !== 'verified') {
      return response.forbidden({
        error: 'KYC verification required before withdrawal',
        kycStatus: user.kycStatus
      })
    }

    const { email, campaignId } = request.only([
      'email',
      'campaignId'
    ])

    // Validate email
    if (!email) {
      return response.badRequest({
        error: 'Email is required'
      })
    }

    try {
      // Create a temporary withdrawal request with email verification
      const withdrawal = await Withdrawal.create({
        creatorId: user.id,
        campaignId: campaignId || 'system',
        amount: 0, // Will be set after verification
        withdrawalFee: 0,
        netAmount: 0,
        currency: 'XOF',
        status: 'EMAIL_VERIFICATION',
        mode: 'identified',
        email: email,
        phoneNumber: null,
        firstName: null,
        lastName: null,
        withdrawalMethod: 'mobile_money',
      })

      // Generate verification code (6 digits)
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString()
      withdrawal.verificationCode = verificationCode
      withdrawal.verificationCodeExpiresAt = DateTime.now().plus({ minutes: 15 }) // 15 minutes
      await withdrawal.save()

      // Send verification email (would call mail service here)
      // const MailService = (await import('#services/mail_service')).default
      // await MailService.sendWithdrawalVerificationEmail(email, verificationCode)

      return response.created({
        message: 'Un code de vérification a été envoyé à votre email.',
        withdrawalId: withdrawal.id,
        email: email,
      })
    } catch (error: any) {
      return response.internalServerError({
        error: 'Failed to create withdrawal request',
        details: error.message
      })
    }
  }

  /**
   * Step 2: Verify email and complete withdrawal with phone number
   */
  public async completeWithdrawal({ params, request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const withdrawal = await Withdrawal.findOrFail(params.id)

    // Check ownership
    if (withdrawal.creatorId !== user.id) {
      return response.forbidden({ error: 'Unauthorized' })
    }

    const { verificationCode, amount, phoneNumber, firstName, lastName } = request.only([
      'verificationCode',
      'amount',
      'phoneNumber',
      'firstName',
      'lastName'
    ])

    // Check verification code
    if (
      withdrawal.verificationCode !== verificationCode ||
      !withdrawal.verificationCodeExpiresAt ||
      withdrawal.verificationCodeExpiresAt < DateTime.now()
    ) {
      return response.badRequest({ error: 'Invalid or expired verification code' })
    }

    // Validate amount
    if (!amount) {
      return response.badRequest({
        error: 'Amount is required'
      })
    }

    const amountValue = parseFloat(amount as string)
    if (amountValue <= 0) {
      return response.badRequest({
        error: 'Amount must be positive'
      })
    }

    // Validate phone number
    if (!phoneNumber) {
      return response.badRequest({
        error: 'Phone number is required'
      })
    }

    try {
      // Calculate estimated completion date based on premium status
      const isPremium = user.isPremium || false
      const delayDays = isPremium ? 1 : Math.floor(Math.random() * 2) + 2 // 2-3 days for standard, 1 day for premium
      const estimatedCompletionDate = DateTime.now().plus({ days: delayDays })

      // Calculate fees: Fixed 100 FCFA for all withdrawals (same for premium and standard)
      const PlatformFeesService = (await import('#services/PlatformFeesService')).default
      const feeBreakdown = PlatformFeesService.calculateWithdrawalFees(amountValue, isPremium)

      // Update withdrawal with complete details
      withdrawal.amount = amountValue
      withdrawal.withdrawalFee = feeBreakdown.fee
      withdrawal.netAmount = feeBreakdown.netAmount
      withdrawal.phoneNumber = phoneNumber
      withdrawal.firstName = firstName || null
      withdrawal.lastName = lastName || null
      withdrawal.status = 'PENDING_VERIFICATION'
      withdrawal.estimatedCompletionDate = estimatedCompletionDate
      withdrawal.verificationCode = null
      withdrawal.verificationCodeExpiresAt = null
      await withdrawal.save()

      // Prepare message based on premium status
      const processingTime = isPremium ? '1 jour' : '2 à 3 jours'

      return response.ok({
        message: `Votre demande de retrait a été enregistrée. Le traitement prendra ${processingTime}. La plateforme prélève 100 FCFA sur tous les retraits.`,
        withdrawal: {
          id: withdrawal.id,
          status: withdrawal.status,
          amount: withdrawal.amount,
          withdrawalFee: withdrawal.withdrawalFee,
          netAmount: withdrawal.netAmount,
          estimatedCompletionDate: withdrawal.estimatedCompletionDate,
          processingTime: processingTime,
          feeAmount: '100 FCFA',
        },
      })
    } catch (error: any) {
      return response.internalServerError({
        error: 'Failed to complete withdrawal request',
        details: error.message
      })
    }
  }

  /**
   * Create a new withdrawal request - DEPRECATED, use requestWithdrawal and completeWithdrawal instead
   */
  public async store({ request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()

    // Check KYC status - MUST be verified
    if (user.kycStatus !== 'verified') {
      return response.forbidden({
        error: 'KYC verification required before withdrawal',
        kycStatus: user.kycStatus
      })
    }

    const { mode, amount, phoneNumber, firstName, lastName, email } = request.only([
      'mode',
      'amount',
      'phoneNumber',
      'firstName',
      'lastName',
      'email'
    ])

    // Validate amount
    if (!amount) {
      return response.badRequest({
        error: 'Amount is required'
      })
    }

    const amountValue = parseFloat(amount as string)
    if (amountValue <= 0) {
      return response.badRequest({
        error: 'Amount must be positive'
      })
    }

    // Validate mode
    if (!['anonymous', 'identified'].includes(mode)) {
      return response.badRequest({
        error: 'Invalid withdrawal mode'
      })
    }

    // Validate phone number (required for both modes)
    if (!phoneNumber) {
      return response.badRequest({
        error: 'Phone number is required'
      })
    }

    // Validate identified mode fields
    if (mode === 'identified') {
      if (!firstName || !lastName || !email) {
        return response.badRequest({
          error: 'First name, last name, and email required for identified mode'
        })
      }
    }

    try {
      // Calculate estimated completion date based on premium status
      const isPremium = user.isPremium || false
      const delayDays = isPremium ? 1 : Math.floor(Math.random() * 2) + 2 // 2-3 days
      const estimatedCompletionDate = DateTime.now().plus({ days: delayDays })

      // Calculate fees: Fixed 100 FCFA for all withdrawals (same for premium and standard)
      const PlatformFeesService = (await import('#services/PlatformFeesService')).default
      const feeBreakdown = PlatformFeesService.calculateWithdrawalFees(amountValue, isPremium)

      // Create withdrawal request
      const withdrawal = await Withdrawal.create({
        creatorId: user.id,
        campaignId: 'system', // In a real flow, you would pass campaignId from the frontend
        amount: amountValue,
        withdrawalFee: feeBreakdown.fee,
        netAmount: feeBreakdown.netAmount,
        currency: 'XOF',
        status: 'PENDING_VERIFICATION',
        mode: mode,
        phoneNumber: phoneNumber,
        firstName: mode === 'identified' ? firstName : null,
        lastName: mode === 'identified' ? lastName : null,
        email: mode === 'identified' ? email : null,
        estimatedCompletionDate: estimatedCompletionDate,
        withdrawalMethod: 'mobile_money', // Default for now
      })

      // Generate verification code (6 digits)
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString()
      withdrawal.verificationCode = verificationCode
      withdrawal.verificationCodeExpiresAt = DateTime.now().plus({ minutes: 15 }) // 15 minutes
      await withdrawal.save()

      // Send verification email (would call mail service here)
      // const MailService = (await import('#services/mail_service')).default
      // await MailService.sendWithdrawalVerificationEmail(user.email, verificationCode)

      return response.created({
        message: 'Un code de vérification a été envoyé à votre email.',
        withdrawal: {
          id: withdrawal.id,
          status: withdrawal.status,
          estimatedCompletionDate: withdrawal.estimatedCompletionDate,
          mode: withdrawal.mode,
          feeAmount: '100 FCFA',
          finalAmount: feeBreakdown.netAmount,
        },
      })
    } catch (error: any) {
      return response.internalServerError({
        error: 'Failed to create withdrawal request',
        details: error.message
      })
    }
  }

  /**
   * Verify withdrawal with email code
   */
  public async verify({ params, request, response, auth }: HttpContext) {
    const user = await auth.use('api').authenticate()
    const withdrawal = await Withdrawal.findOrFail(params.id)

    // Check ownership
    if (withdrawal.creatorId !== user.id) {
      return response.forbidden({ error: 'Unauthorized' })
    }

    const { verificationCode } = request.only(['verificationCode'])

    // Check verification code
    if (
      withdrawal.verificationCode !== verificationCode ||
      !withdrawal.verificationCodeExpiresAt ||
      withdrawal.verificationCodeExpiresAt < DateTime.now()
    ) {
      return response.badRequest({ error: 'Invalid or expired verification code' })
    }

    // Mark as verified
    withdrawal.status = 'APPROVED'
    withdrawal.verificationCode = null
    withdrawal.verificationCodeExpiresAt = null
    withdrawal.approvedAt = DateTime.now()
    await withdrawal.save()

    return response.ok({
      message: 'Withdrawal approved! Funds will be transferred within 2-3 business days.',
      withdrawal: {
        id: withdrawal.id,
        status: withdrawal.status,
        amount: withdrawal.amount,
      },
    })
  }

  /**
   * Show a specific withdrawal
   */
  public async show({ params, response }: HttpContext) {
    const withdrawal = await Withdrawal.findOrFail(params.id)
    return response.ok({ withdrawal })
  }
}
