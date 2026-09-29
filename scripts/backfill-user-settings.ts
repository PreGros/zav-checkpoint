import { db } from '../db'

async function backfillUserSettings() {
  await db
    .insertInto('user_settings')
    .columns(['user_id'])
    .expression((eb) =>
      eb
        .selectFrom('user')
        .select('id')
        .where((eb) =>
          eb.not(
            eb.exists(
              eb
                .selectFrom('user_settings')
                .select('user_id')
                .whereRef('user_settings.user_id', '=', 'user.id')
            )
          )
        )
    )
    .execute()

  console.log('✅ User settings doplněny')
  process.exit(0)
}

backfillUserSettings().catch((err) => {
  console.error('❌ Backfill selhal:', err)
  process.exit(1)
})