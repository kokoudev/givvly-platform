import { DateTime } from 'luxon'
import { BaseModel, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'

export default class AuditLog extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public userId: string | null

  @column()
  public action: string

  @column()
  public resourceType: string

  @column()
  public resourceId: string | null

  @column()
  public oldValues: string | null

  @column()
  public newValues: string | null

  @column()
  public ipAddress: string | null

  @column()
  public userAgent: string | null

  @column()
  public success: boolean

  @column()
  public errorMessage: string | null

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  // Relationships
  @belongsTo(() => User, {
    foreignKey: 'userId'
  })
  public user: BelongsTo<typeof User>
}
