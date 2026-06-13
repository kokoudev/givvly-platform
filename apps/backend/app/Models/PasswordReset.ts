import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'

export default class PasswordReset extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public userId: string

  @column()
  public tokenHash: string

  @column()
  public expiresAt: DateTime

  @column()
  public usedAt: DateTime | null

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  // Relationships
  @belongsTo(() => User, {
    foreignKey: 'userId'
  })
  public user: BelongsTo<typeof User>
}
