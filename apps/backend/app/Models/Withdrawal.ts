import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'
import Campaign from './Campaign'

export default class Withdrawal extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public campaignId: string

  @column()
  public creatorId: string

  @column()
  public amount: number

  @column()
  public withdrawalFee: number

  @column()
  public netAmount: number

  @column()
  public mode: 'anonymous' | 'identified'

  @column()
  public phoneNumber: string | null

  @column()
  public firstName: string | null

  @column()
  public lastName: string | null

  @column()
  public email: string | null

  @column()
  public currency: string

  @column()
  public withdrawalMethod: string

  @column()
  public bankAccountNumber: string | null

  @column()
  public bankCode: string | null

  @column()
  public bankName: string | null

  @column()
  public mobileMoneyNumber: string | null

  @column()
  public status: string

  @column()
  public adminNotes: string | null

  @column()
  public processedByAdminId: string | null

  @column.dateTime({ columnName: 'requested_at' })
  public requestedAt: DateTime

  @column.dateTime({ columnName: 'processed_at' })
  public processedAt: DateTime | null

  @column.dateTime({ columnName: 'completed_at' })
  public completedAt: DateTime | null

  @column.dateTime({ columnName: 'estimated_completion_date' })
  public estimatedCompletionDate: DateTime | null

  @column()
  public verificationCode: string | null

  @column.dateTime({ columnName: 'verification_code_expires_at' })
  public verificationCodeExpiresAt: DateTime | null

  @column.dateTime({ columnName: 'approved_at' })
  public approvedAt: DateTime | null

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
    foreignKey: 'creatorId'
  })
  public creator: BelongsTo<typeof User>

  @belongsTo(() => User, {
    foreignKey: 'processedByAdminId'
  })
  public processedBy: BelongsTo<typeof User>
}
