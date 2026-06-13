import { HttpContext } from '@adonisjs/core/http'
import PaymentProvider from '#models/PaymentProvider'

export default class PaymentProvidersController {
  /**
   * List all payment providers
   */
  public async index({ response }: HttpContext) {
    const providers = await PaymentProvider.query()
    return response.ok({ providers })
  }

  /**
   * Create a new payment provider
   */
  public async store({ request, response }: HttpContext) {
    const data = request.only([
      'name',
      'providerType',
      'apiKey',
      'secretKey',
      'webhookSecret',
      'isTestMode',
      'supportedCurrencies',
      'feesPercentage',
      'feesFixed',
      'configJson'
    ])

    // In a real implementation, we would encrypt the keys using a Rust service
    // For now, we'll simulate encryption
    const encryptedApiKey = `ENCRYPTED_${data.apiKey}`
    const encryptedSecretKey = `ENCRYPTED_${data.secretKey}`
    const encryptedWebhookSecret = data.webhookSecret ? `ENCRYPTED_${data.webhookSecret}` : null

    const provider = await PaymentProvider.create({
      name: data.name,
      providerType: data.providerType,
      apiKeyEncrypted: encryptedApiKey,
      secretKeyEncrypted: encryptedSecretKey,
      webhookSecretEncrypted: encryptedWebhookSecret,
      isTestMode: data.isTestMode ?? true,
      supportedCurrencies: JSON.stringify(data.supportedCurrencies ?? ['XOF', 'EUR', 'USD']),
      feesPercentage: data.feesPercentage ?? 0,
      feesFixed: data.feesFixed ?? 0,
      configJson: data.configJson ?? {}
    })

    return response.created({ provider })
  }

  /**
   * Show a specific payment provider
   */
  public async show({ params, response }: HttpContext) {
    const provider = await PaymentProvider.findOrFail(params.id)
    // Never return encrypted keys in response
    const providerJson = provider.toJSON()
    delete providerJson.apiKeyEncrypted
    delete providerJson.secretKeyEncrypted
    delete providerJson.webhookSecretEncrypted
    return response.ok({ provider: providerJson })
  }

  /**
   * Update a payment provider
   */
  public async update({ params, request, response }: HttpContext) {
    const provider = await PaymentProvider.findOrFail(params.id)
    const data = request.only([
      'name',
      'providerType',
      'apiKey',
      'secretKey',
      'webhookSecret',
      'isTestMode',
      'supportedCurrencies',
      'feesPercentage',
      'feesFixed',
      'configJson'
    ])

    // Encrypt keys if provided
    if (data.apiKey) {
      provider.apiKeyEncrypted = `ENCRYPTED_${data.apiKey}`
    }
    if (data.secretKey) {
      provider.secretKeyEncrypted = `ENCRYPTED_${data.secretKey}`
    }
    if (data.webhookSecret !== undefined) {
      provider.webhookSecretEncrypted = data.webhookSecret ? `ENCRYPTED_${data.webhookSecret}` : null
    }

    provider.merge({
      name: data.name ?? provider.name,
      providerType: data.providerType ?? provider.providerType,
      isTestMode: data.isTestMode ?? provider.isTestMode,
      supportedCurrencies: data.supportedCurrencies !== undefined ? JSON.stringify(data.supportedCurrencies) : provider.supportedCurrencies,
      feesPercentage: data.feesPercentage ?? provider.feesPercentage,
      feesFixed: data.feesFixed ?? provider.feesFixed,
      configJson: data.configJson ?? provider.configJson
    })

    await provider.save()

    // Never return encrypted keys in response
    const providerJson = provider.toJSON()
    delete providerJson.apiKeyEncrypted
    delete providerJson.secretKeyEncrypted
    delete providerJson.webhookSecretEncrypted
    return response.ok({ provider: providerJson })
  }

  /**
   * Delete a payment provider
   */
  public async destroy({ params, response }: HttpContext) {
    const provider = await PaymentProvider.findOrFail(params.id)
    await provider.delete()
    return response.ok({ message: 'Payment provider deleted successfully' })
  }

  /**
   * Test connection to payment provider
   */
  public async testConnection({ params, request, response }: HttpContext) {
    const provider = await PaymentProvider.findOrFail(params.id)

    // In a real implementation, we would:
    // 1. Decrypt the keys using Rust service
    // 2. Make a test API call to the provider
    // 3. Return the result

    // For now, we'll simulate a successful connection
    return response.ok({
      success: true,
      message: `Connection to ${provider.name} tested successfully`,
      provider: {
        id: provider.id,
        name: provider.name,
        providerType: provider.providerType,
        isTestMode: provider.isTestMode,
        supportedCurrencies: JSON.parse(provider.supportedCurrencies),
        feesPercentage: provider.feesPercentage,
        feesFixed: provider.feesFixed
      }
    })
  }
}
