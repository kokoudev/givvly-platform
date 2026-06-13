import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'

export default class KycDocument extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public userId: string

  @column()
  public idCardFrontUrl: string | null

  @column()
  public idCardBackUrl: string | null

  @column()
  public selfieUrl: string | null

  @column()
  public idCardType: string | null

  @column()
  public idCardNumber: string | null

  @column()
  public fullNameOnDocument: string | null

  @column()
  public dateOfBirth: DateTime | null

  @column()
  public status: string

  @column()
  public submittedAt: DateTime

  @column()
  public reviewedAt: DateTime | null

  @column()
  public reviewedByAdminId: string | null

  @column()
  public rejectionReason: string | null

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  @column.dateTime({
    columnName: 'updated_at',
    autoCreate: true,
    autoUpdate: true,
  })
  public updatedAt: DateTime

  // Relationships
  @belongsTo(() => User, {
    foreignKey: 'userId'
  })
  public user: BelongsTo<typeof User>
}
