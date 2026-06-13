import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class PaymentProvider extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public name: string

  @column()
  public providerType: string

  @column()
  public apiKeyEncrypted: string

  @column()
  public secretKeyEncrypted: string

  @column()
  public webhookSecretEncrypted: string | null

  @column()
  public isTestMode: boolean

  @column()
  public supportedCurrencies: string

  @column()
  public feesPercentage: number

  @column()
  public feesFixed: number

  @column()
  public configJson: string

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  @column.dateTime({
    columnName: 'updated_at',
    autoCreate: true,
    autoUpdate: true,
  })
  public updatedAt: DateTime
}
