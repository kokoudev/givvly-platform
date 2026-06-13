import { DatabaseConfig } from '@adonisjs/lucid/types/database'

const databaseConfig: DatabaseConfig = {
  connection: 'mysql',

  connections: {
    mysql: {
      client: 'mysql2',
      connection: {
        host: process.env.MYSQL_HOST || 'localhost',
        port: Number(process.env.MYSQL_PORT || 3306),
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || 'root',
        database: process.env.MYSQL_DATABASE || 'givvly_crowdfunding',
      },
      healthCheck: false,
      debug: false,
    },
  },
}

export default databaseConfig