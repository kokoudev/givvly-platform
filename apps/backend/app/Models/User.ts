import { DateTime } from 'luxon'
import { BaseModel, column, hasMany, hasOne } from '@adonisjs/lucid/orm'
import type { HasMany, HasOne } from '@adonisjs/lucid/types/relations'
import KycDocument from './KycDocument.js'
import Campaign from './Campaign.js'
import Donation from './Donation.js'
import Withdrawal from './Withdrawal.js'
import Notification from './Notification.js'
import Session from './Session.js'
import PasswordReset from './PasswordReset.js'

export default class User extends BaseModel {
  @column({ isPrimary: true })
  public id: string

  @column()
  public email: string

  @column()
  public passwordHash: string

  @column()
  public firstName: string | null

  @column()
  public lastName: string | null

  @column()
  public phone: string | null

  @column()
  public countryCode: string | null

  @column()
  public profilePictureUrl: string | null

  @column()
  public role: string

  @column()
  public kycStatus: string

  @column.dateTime({ columnName: 'kyc_verified_at' })
  public kycVerifiedAt: DateTime | null

  @column()
  public kycDocumentUrl: string | null

  @column()
  public kycRejectionReason: string | null

  @column.dateTime({ columnName: 'banned_until' })
  public bannedUntil: DateTime | null

  @column()
  public kycDocumentId: string | null

  @column()
  public bio: string | null

  @column.boolean()
  public isActive: boolean

  @column.boolean()
  public isPremium: boolean

  @column.boolean()
  public emailVerified: boolean

  @column.boolean({ columnName: 'two_factor_enabled' })
  public twoFactorEnabled: boolean

  @column.boolean({ columnName: 'has_local_password' })
  public hasLocalPassword: boolean

  @column.dateTime({ columnName: 'email_verified_at' })
  public emailVerifiedAt: DateTime | null

  @column.dateTime({ columnName: 'created_at' })
  public createdAt: DateTime

  @column.dateTime({
    columnName: 'updated_at',
    autoCreate: true,
    autoUpdate: true,
  })
  public updatedAt: DateTime

  @column.dateTime({ columnName: 'deleted_at' })
  public deletedAt: DateTime | null

  // Relationships
  @hasOne(() => KycDocument, {
    foreignKey: 'userId',
  })
  public kycDocument: HasOne<typeof KycDocument>

  @hasMany(() => Campaign, {
    foreignKey: 'creatorId',
  })
  public campaigns: HasMany<typeof Campaign>

  @hasMany(() => Donation, {
    foreignKey: 'donorId',
  })
  public donations: HasMany<typeof Donation>

  @hasMany(() => Withdrawal, {
    foreignKey: 'creatorId',
  })
  public withdrawals: HasMany<typeof Withdrawal>

  @hasMany(() => Notification, {
    foreignKey: 'userId',
  })
  public notifications: HasMany<typeof Notification>

  @hasMany(() => Session, {
    foreignKey: 'userId',
  })
  public sessions: HasMany<typeof Session>

  @hasMany(() => PasswordReset, {
    foreignKey: 'userId',
  })
  public passwordResets: HasMany<typeof PasswordReset>
}
