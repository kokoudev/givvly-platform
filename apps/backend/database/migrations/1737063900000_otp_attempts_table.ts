import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'otp_attempts'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.string('identifier', 255).notNullable()
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['identifier'], 'idx_otp_attempts_identifier')
      table.index(['created_at'], 'idx_otp_attempts_created_at')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}
