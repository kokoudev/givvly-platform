import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'
import Campaign from './Campaign'

export default class ModerationReport extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public campaignId: string | null

  @column()
  public reportedByUserId: string

  @column()
  public reason: string

  @column()
  public description: string

  @column()
  public evidenceUrls: string | null

  @column()
  public status: string

  @column()
  public resolvedByAdminId: string | null

  @column()
  public resolutionNotes: string | null

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  @column.dateTime({
    columnName: 'updated_at',
    autoCreate: true,
    autoUpdate: true,
  })
  public updatedAt: DateTime

  @column.dateTime({ columnName: 'resolved_at' })
  public resolvedAt: DateTime | null

  // Relationships
  @belongsTo(() => Campaign, {
    foreignKey: 'campaignId'
  })
  public campaign: BelongsTo<typeof Campaign>

  @belongsTo(() => User, {
    foreignKey: 'reportedByUserId'
  })
  public reportedBy: BelongsTo<typeof User>

  @belongsTo(() => User, {
    foreignKey: 'resolvedByAdminId'
  })
  public resolvedBy: BelongsTo<typeof User>
}
