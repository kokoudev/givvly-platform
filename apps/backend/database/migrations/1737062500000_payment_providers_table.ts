import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'payment_providers'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.string('name', 100).notNullable()
      table.string('providerType', 50).notNullable()
      table.string('apiKeyEncrypted').notNullable()
      table.string('secretKeyEncrypted').notNullable()
      table.string('webhookSecretEncrypted')
      table.boolean('isTestMode').defaultTo(true)
      table.string('supportedCurrencies').notNullable()
      table.decimal('feesPercentage', 5, 2).notNullable().defaultTo(0)
      table.decimal('feesFixed', 10, 2).notNullable().defaultTo(0)
      table.text('configJson')
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).defaultTo(this.now())
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['providerType'], 'idx_payment_providers_type')
      table.index(['isTestMode'], 'idx_payment_providers_active')
    })
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}