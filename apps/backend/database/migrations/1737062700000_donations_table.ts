import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'donations'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('campaign_id').notNullable().references('id').inTable('campaigns').onDelete('CASCADE')
      table.uuid('donor_id').references('id').inTable('users').onDelete('SET NULL')
      table.string('anonymous_donor_name', 100)
      table.string('anonymous_donor_email', 255)
      table.string('anonymous_donor_phone', 20)
      table.decimal('amount', 15, 2).notNullable()
      table.string('currency', 3).defaultTo('XOF')
      table.boolean('is_anonymous').defaultTo(false)
      table.text('donor_message')
      table.string('payment_id', 255)
      table.string('payment_method', 50)
      table.string('payment_status', 50).defaultTo('PENDING')
      table.string('public_name', 100)
      table.boolean('show_donor').defaultTo(true)
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['campaign_id'], 'idx_donations_campaign_id')
      table.index(['donor_id'], 'idx_donations_donor_id')
      table.index(['payment_status'], 'idx_donations_payment_status')
      table.index(['created_at'], 'idx_donations_created_at')
    })

    // Check constraint
    this.schema.raw(`ALTER TABLE ${this.tableName} ADD CONSTRAINT amount_positive CHECK (amount > 0)`)
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}