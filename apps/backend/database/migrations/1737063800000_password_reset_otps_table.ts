import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'password_reset_otps'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('identifier', 255).notNullable() // email, phone, or name
      table.string('otp', 6).notNullable()
      table.timestamp('expires_at', { useTz: false }).notNullable()
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['user_id'], 'idx_password_reset_otps_user_id')
      table.index(['identifier'], 'idx_password_reset_otps_identifier')
      table.index(['otp'], 'idx_password_reset_otps_otp')
      table.index(['expires_at'], 'idx_password_reset_otps_expires_at')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}
