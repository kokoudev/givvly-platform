import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'password_resets'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('token_hash', 255).notNullable().unique()
      table.timestamp('expires_at', { useTz: false }).notNullable()
      table.timestamp('used_at', { useTz: false })
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['user_id'], 'idx_password_resets_user_id')
      table.index(['token_hash'], 'idx_password_resets_token_hash')
      table.index(['expires_at'], 'idx_password_resets_expires_at')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}