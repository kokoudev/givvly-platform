import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'
import Campaign from './Campaign'

export default class Donation extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public campaignId: string

  @column()
  public donorId: string | null

  @column()
  public anonymousDonorName: string | null

  @column()
  public anonymousDonorEmail: string | null

  @column()
  public anonymousDonorPhone: string | null

  @column()
  public amount: number

  @column()
  public platformFee: number

  @column()
  public netAmount: number

  @column()
  public currency: string

  @column()
  public isAnonymous: boolean

  @column()
  public donorMessage: string | null

  @column()
  public paymentId: string | null

  @column()
  public paymentMethod: string | null

  @column()
  public paymentStatus: string

  @column()
  public publicName: string | null

  @column()
  public showDonor: boolean

  @column.dateTime({ columnName: 'paid_at' })
  public paidAt: DateTime | null

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  @column.dateTime({
    columnName: 'updated_at',
    autoCreate: true,
    autoUpdate: true,
  })
  public updatedAt: DateTime

  // Relationships
  @belongsTo(() => Campaign, {
    foreignKey: 'campaignId'
  })
  public campaign: BelongsTo<typeof Campaign>

  @belongsTo(() => User, {
    foreignKey: 'donorId'
  })
  public donor: BelongsTo<typeof User>
}
