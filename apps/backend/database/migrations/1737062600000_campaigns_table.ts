import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'campaigns'

  public async up () {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary().defaultTo(this.db.rawQuery('UUID()'))
      table.uuid('creator_id').notNullable().references('id').inTable('users').onDelete('CASCADE')
      table.string('title', 255).notNullable()
      table.string('slug', 255).notNullable().unique()
      table.text('description').notNullable()
      table.string('category', 50)
      table.string('cover_image_url', 500)
      table.text('images_urls')
      table.string('video_url', 500)
      table.integer('video_duration_seconds')
      table.decimal('target_amount', 15, 2)
      table.string('target_currency', 3).defaultTo('XOF')
      table.decimal('current_amount', 15, 2).defaultTo(0)
      table.string('objective_type', 50)
      table.timestamp('expires_at', { useTz: false })
      table.string('status', 50).defaultTo('DRAFT')
      table.boolean('is_featured').defaultTo(false)
      table.boolean('is_verified').defaultTo(false)
      table.integer('donor_count').defaultTo(0)
      table.integer('view_count').defaultTo(0)
      table.integer('share_count').defaultTo(0)
      table.timestamp('created_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('updated_at', { useTz: false }).defaultTo(this.now())
      table.timestamp('published_at', { useTz: false })
      table.timestamp('deleted_at', { useTz: false })
    })

    // Indexes
    this.schema.table(this.tableName, (table) => {
      table.index(['creator_id'], 'idx_campaigns_creator_id')
      table.index(['status'], 'idx_campaigns_status')
      table.index(['slug'], 'idx_campaigns_slug')
      table.index(['created_at'], 'idx_campaigns_created_at')
      table.index(['expires_at'], 'idx_campaigns_expires_at')
    })

    // Check constraints
    this.schema.raw(`ALTER TABLE ${this.tableName} ADD CONSTRAINT title_not_empty CHECK (CHAR_LENGTH(title) >= 10)`)
    this.schema.raw(`ALTER TABLE ${this.tableName} ADD CONSTRAINT slug_lowercase CHECK (slug = LOWER(slug))`)
  }

  public async down () {
    this.schema.dropTable(this.tableName)
  }
}