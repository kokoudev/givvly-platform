import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './User'
import Campaign from './Campaign'
import Donation from './Donation'

export default class Notification extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public userId: string

  @column()
  public type: string

  @column()
  public title: string

  @column()
  public message: string | null

  @column()
  public relatedCampaignId: string | null

  @column()
  public relatedDonationId: string | null

  @column()
  public isRead: boolean

  @column()
  public readAt: DateTime | null

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  // Relationships
  @belongsTo(() => User, {
    foreignKey: 'userId'
  })
  public user: BelongsTo<typeof User>

  @belongsTo(() => Campaign, {
    foreignKey: 'relatedCampaignId'
  })
  public relatedCampaign: BelongsTo<typeof Campaign>

  @belongsTo(() => Donation, {
    foreignKey: 'relatedDonationId'
  })
  public relatedDonation: BelongsTo<typeof Donation>
}
