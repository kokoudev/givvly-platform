import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.string('email', 255).notNullable().unique()
      table.string('password_hash', 255).notNullable()
      table.string('first_name', 100)
      table.string('last_name', 100)
      table.string('phone', 20)
      table.string('country_code', 2)
      table.string('profile_picture_url', 500)
      table.string('role', 50).defaultTo('USER')
      table.string('kyc_status', 50).defaultTo('PENDING')
      table.dateTime('kyc_verified_at')
      table.uuid('kyc_document_id')
      table.text('bio')
      table.boolean('is_active').defaultTo(true)
      table.boolean('email_verified').defaultTo(false)
      table.dateTime('email_verified_at')
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('deleted_at', { useTz: false })

      // Check constraint for lowercase email
      table.raw(`CONSTRAINT email_lowercase CHECK (email = LOWER(email))`)
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['email'], 'idx_users_email')
      table.index(['role'], 'idx_users_role')
      table.index(['kyc_status'], 'idx_users_kyc_status')
      table.index(['created_at'], 'idx_users_created_at')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}