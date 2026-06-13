import { Env } from '@adonisjs/core'

export default Env.create(new URL('../../../', import.meta.url), {
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const).optional('development'),
  PORT: Env.schema.number.optional(3333),
  HOST: Env.schema.string.optional('0.0.0.0'),
  APP_KEY: Env.schema.string(),
  MYSQL_HOST: Env.schema.string.optional('localhost'),
  MYSQL_PORT: Env.schema.number.optional(3306),
  MYSQL_USER: Env.schema.string.optional('root'),
  MYSQL_PASSWORD: Env.schema.string.optional('root'),
  MYSQL_DATABASE: Env.schema.string.optional('givvly_crowdfunding'),
  AUTH_SECRET: Env.schema.string.optional('default-secret'),
  AUTH_URL: Env.schema.string.optional('http://localhost:3333'),
  HUGGINGFACE_API_KEY: Env.schema.string.optional(''),
  HUGGINGFACE_MODEL: Env.schema.string.optional('mistralai/Mistral-7B-Instruct-v0.3'),
})
