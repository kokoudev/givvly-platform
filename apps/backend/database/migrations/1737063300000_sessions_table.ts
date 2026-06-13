import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'sessions'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('token_hash', 255).notNullable().unique()
      table.string('ip_address', 45)
      table.string('user_agent', 255)
      table.string('device_name', 100)
      table.timestamp('expires_at', { useTz: false }).notNullable()
      table.timestamp('last_activity_at', { useTz: false }).defaultTo(this.now())
      table.boolean('is_active').defaultTo(true)
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['user_id'], 'idx_sessions_user_id')
      table.index(['token_hash'], 'idx_sessions_token_hash')
      table.index(['expires_at'], 'idx_sessions_expires_at')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}