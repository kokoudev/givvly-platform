import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from './User.js'
import Donation from './Donation.js'
import Withdrawal from './Withdrawal.js'
import ModerationReport from './ModerationReport.js'

export default class Campaign extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public creatorId: string

  @column()
  public title: string

  @column()
  public slug: string

  @column()
  public description: string

  @column()
  public category: string

  @column()
  public coverImageUrl: string | null

  @column()
  public imagesUrls: string | null

  @column()
  public videoUrl: string | null

  @column()
  public videoDurationSeconds: number | null

  @column()
  public targetAmount: number

  @column()
  public targetCurrency: string

  @column()
  public currentAmount: number

  @column()
  public objectiveType: string

  @column()
  public expiresAt: DateTime | null

  @column()
  public status: string

  @column()
  public isFeatured: boolean

  @column()
  public isVerified: boolean

  @column()
  public donorCount: number

  @column()
  public viewCount: number

  @column()
  public shareCount: number

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  @column.dateTime({
    columnName: 'updated_at',
    autoCreate: true,
    autoUpdate: true,
  })
  public updatedAt: DateTime

  @column.dateTime({ columnName: 'published_at' })
  public publishedAt: DateTime | null

  @column.dateTime({ columnName: 'deleted_at' })
  public deletedAt: DateTime | null

  @column.dateTime({ columnName: 'closed_at' })
  public closedAt: DateTime | null

  // Relationships
  @belongsTo(() => User, {
    foreignKey: 'creatorId'
  })
  public creator: BelongsTo<typeof User>

  @hasMany(() => Donation, {
    foreignKey: 'campaignId'
  })
  public donations: HasMany<typeof Donation>

  @hasMany(() => Withdrawal, {
    foreignKey: 'campaignId'
  })
  public withdrawals: HasMany<typeof Withdrawal>

  @hasMany(() => ModerationReport, {
    foreignKey: 'campaignId'
  })
  public moderationReports: HasMany<typeof ModerationReport>
}
