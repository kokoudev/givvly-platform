import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'

export default class ApiKeyLog extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public agentName: string

  @column()
  public serviceName: string

  @column()
  public apiKeyPrefix: string | null

  @column()
  public apiKeyHash: string

  @column()
  public environment: string

  @column()
  public addedByUserId: string | null

  @column()
  public purpose: string | null

  @column()
  public isActive: boolean

  @column()
  public lastUsedAt: DateTime | null

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  @column.dateTime({ columnName: 'expires_at' })
  public expiresAt: DateTime | null

  // Relationships
  @belongsTo(() => User, {
    foreignKey: 'addedByUserId'
  })
  public addedBy: BelongsTo<typeof User>
}
