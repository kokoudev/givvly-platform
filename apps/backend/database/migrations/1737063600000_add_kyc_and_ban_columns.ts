import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  public async up() {
    this.schema.table(this.tableName, (table) => {
      table.string('kyc_document_url', 500).nullable()
      table.text('kyc_rejection_reason').nullable()
      table.timestamp('banned_until', { useTz: false }).nullable()
    })
  }

  public async down() {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('kyc_document_url')
      table.dropColumn('kyc_rejection_reason')
      table.dropColumn('banned_until')
    })
  }
}
