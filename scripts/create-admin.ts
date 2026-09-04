import { auth } from '../auth'
import { db } from '../db'

async function createAdmin() {
  const email = process.argv[2]
  const password = process.argv[3]
  const name = process.argv[4] || 'Admin'

  if (!email || !password) {
    console.error('Použití: tsx scripts/create-admin.ts <email> <heslo> [jméno]')
    process.exit(1)
  }

  const result = await auth.api.signUpEmail({
    body: { email, password, name },
  })

  await db
    .updateTable('user')
    .set({ role: 'admin' })
    .where('id', '=', result.user.id)
    .execute()

  console.log('✅ Admin vytvořen s rolí admin:', result.user.email)
  await db.destroy()
  process.exit(0)
}

createAdmin()