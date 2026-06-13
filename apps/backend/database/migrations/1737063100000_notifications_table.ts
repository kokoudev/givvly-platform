import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'notifications'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('type', 50)
      table.string('title', 255).notNullable()
      table.text('message')
      table.uuid('related_campaign_id').references('id').inTable('campaigns').onDelete('SET NULL')
      table.uuid('related_donation_id').references('id').inTable('donations').onDelete('SET NULL')
      table.boolean('is_read').defaultTo(false)
      table.timestamp('read_at', { useTz: false })
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['user_id'], 'idx_notifications_user_id')
      table.index(['is_read'], 'idx_notifications_is_read')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}