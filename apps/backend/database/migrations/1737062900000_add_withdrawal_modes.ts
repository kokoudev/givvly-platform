import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'withdrawals'

  public async up () {
    this.schema.table(this.tableName, (table) => {
      // Add new columns for withdrawal modes
      table.enum('mode', ['anonymous', 'identified']).defaultTo('identified').after('amount')
      table.string('phone_number', 50).nullable().after('mode')
      table.string('first_name', 100).nullable().after('phone_number')
      table.string('last_name', 100).nullable().after('first_name')
      table.string('email', 255).nullable().after('last_name')
      table.timestamp('estimated_completion_date', { useTz: false }).nullable().after('completed_at')
    })
  }

  public async down () {
    this.schema.table(this.tableName, (table) => {
      table.dropColumn('mode')
      table.dropColumn('phone_number')
      table.dropColumn('first_name')
      table.dropColumn('last_name')
      table.dropColumn('email')
      table.dropColumn('estimated_completion_date')
    })
  }
}
