import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'api_keys_logs'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.string('agent_name', 100).notNullable()
      table.string('service_name', 100).notNullable()
      table.string('api_key_prefix', 20)
      table.string('api_key_hash', 255).notNullable()
      table.string('environment', 20).notNullable()
      table.uuid('added_by_user_id').references('id').inTable('users').onDelete('SET NULL')
      table.text('purpose')
      table.boolean('is_active').defaultTo(true)
      table.timestamp('last_used_at', { useTz: false })
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('expires_at', { useTz: false })
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['agent_name'], 'idx_api_logs_agent')
      table.index(['service_name'], 'idx_api_logs_service')
      table.index(['is_active'], 'idx_api_logs_active')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}