import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'donations'

  public async up() {
    this.schema.table(this.tableName, (table) => {
      table.decimal('platform_fee', 15, 2).defaultTo(0).comment('Platform maintenance fee (200 FCFA) + processing fee')
      table.decimal('net_amount', 15, 2).defaultTo(0).comment('Amount after fees')
      table.timestamp('paid_at').nullable()
    })
  }

  public async down() {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('platform_fee')
      table.dropColumn('net_amount')
      table.dropColumn('paid_at')
    })
  }
}
