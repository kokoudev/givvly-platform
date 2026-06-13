import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'moderation_reports'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('campaign_id').references('id').inTable('campaigns').onDelete('SET NULL')
      table.uuid('reported_by_user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('reason', 50)
      table.text('description').notNullable()
      table.text('evidence_urls')
      table.string('status', 50).defaultTo('PENDING')
      table.uuid('resolved_by_admin_id').references('id').inTable('users').onDelete('SET NULL')
      table.text('resolution_notes')
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('resolved_at', { useTz: false })
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['campaign_id'], 'idx_reports_campaign_id')
      table.index(['status'], 'idx_reports_status')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}