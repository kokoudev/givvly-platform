import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'withdrawals'

  public async up () {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('verification_code').nullable()
      table.timestamp('verification_code_expires_at', { useTz: false }).nullable()
      table.timestamp('approved_at', { useTz: false }).nullable()
    })
  }

  public async down () {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('verification_code')
      table.dropColumn('verification_code_expires_at')
      table.dropColumn('approved_at')
    })
  }
}
