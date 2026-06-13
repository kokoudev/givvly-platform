import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'

export default class Session extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public userId: string

  @column()
  public tokenHash: string

  @column()
  public ipAddress: string | null

  @column()
  public userAgent: string | null

  @column()
  public deviceName: string | null

  @column()
  public expiresAt: DateTime

  @column()
  public lastActivityAt: DateTime

  @column()
  public isActive: boolean

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  // Relationships
  @belongsTo(() => User, {
    foreignKey: 'userId'
  })
  public user: BelongsTo<typeof User>
}
