import { betterAuth } from 'better-auth'
import { admin } from 'better-auth/plugins'
import { Pool } from 'pg'
import { db } from './db'

export const auth = betterAuth({
  database: new Pool({
    connectionString: process.env.DATABASE_URL,
  }),

  emailAndPassword: {
    enabled: true,
  },

  user: {
    additionalFields: {
      isPublic: {
        type: 'boolean',
        required: false,
        defaultValue: false,
        input: true,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await db
            .insertInto('user_settings')
            .values({
              user_id: user.id,
            })
            .execute()
        },
      },
    },
  },

  plugins: [admin()],
})