import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'audit_logs'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('user_id').references('id').inTable('users').onDelete('SET NULL')
      table.string('action', 100).notNullable()
      table.string('resource_type', 50)
      table.uuid('resource_id').references('id').inTable('users').onDelete('SET NULL') // Simplified for example
      table.text('old_values')
      table.text('new_values')
      table.string('ip_address', 45)
      table.text('user_agent')
      table.boolean('success').defaultTo(true)
      table.text('error_message')
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['user_id'], 'idx_audit_logs_user_id')
      table.index(['resource_type'], 'idx_audit_logs_resource_type')
      table.index(['action'], 'idx_audit_logs_action')
      table.index(['created_at'], 'idx_audit_logs_created_at')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}