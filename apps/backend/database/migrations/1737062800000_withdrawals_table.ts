import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'withdrawals'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('campaign_id').notNullable().references('id').inTable('campaigns').onDelete('CASCADE')
      table.uuid('creator_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.decimal('amount', 15, 2).notNullable()
      table.string('currency', 3).defaultTo('XOF')
      table.string('withdrawal_method', 50)
      table.string('bank_account_number', 255)
      table.string('bank_code', 10)
      table.string('bank_name', 100)
      table.string('mobile_money_number', 255)
      table.string('status', 50).defaultTo('PENDING')
      table.text('admin_notes')
      table.uuid('processed_by_admin_id').references('id').inTable('users').onDelete('SET NULL')
      table.timestamp('requested_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('processed_at', { useTz: false })
      table.timestamp('completed_at', { useTz: false })
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['campaign_id'], 'idx_withdrawals_campaign_id')
      table.index(['creator_id'], 'idx_withdrawals_creator_id')
      table.index(['status'], 'idx_withdrawals_status')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}