import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'withdrawals'

  public async up() {
    this.schema.table(this.tableName, (table) => {
      table.decimal('withdrawal_fee', 15, 2).defaultTo(0).comment('Withdrawal fee (5% + 100 FCFA standard, 3% + 100 FCFA premium)')
      table.decimal('net_amount', 15, 2).defaultTo(0).comment('Amount after fees')
    })
  }

  public async down() {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('withdrawal_fee')
      table.dropColumn('net_amount')
    })
  }
}
