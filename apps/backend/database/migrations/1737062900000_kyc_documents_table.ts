import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'kyc_documents'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('id_card_front_url', 500)
      table.string('id_card_back_url', 500)
      table.string('selfie_url', 500)
      table.string('id_card_type', 50)
      table.string('id_card_number', 100)
      table.string('full_name_on_document', 200)
      table.date('date_of_birth')
      table.string('status', 50).defaultTo('PENDING')
      table.timestamp('submitted_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('reviewed_at', { useTz: false })
      table.uuid('reviewed_by_admin_id').references('id').inTable('users').onDelete('SET NULL')
      table.text('rejection_reason')
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['user_id'], 'idx_kyc_user_id')
      table.index(['status'], 'idx_kyc_status')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}