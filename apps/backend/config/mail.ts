import env from '#start/env'

const mailConfig = {
  default: 'smtp',

  mailers: {
    smtp: {
      host: env.get('MAIL_HOST', 'smtp.gmail.com'),
      port: env.get('MAIL_PORT', 587),
      username: env.get('MAIL_USERNAME'),
      password: env.get('MAIL_PASSWORD'),
      from: {
        address: env.get('MAIL_FROM_ADDRESS', 'noreply@givvly.com'),
        name: env.get('MAIL_FROM_NAME', 'GIVVLY'),
      },
    },
  },
}

export default mailConfig
