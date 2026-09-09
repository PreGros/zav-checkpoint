import { auth } from '../auth'

const TEST_USERS = [
  { email: 'petr@test.cz', password: 'testheslo123', name: 'Petr Testovací' },
  { email: 'jana@test.cz', password: 'testheslo123', name: 'Jana Testovací' },
  { email: 'martin@test.cz', password: 'testheslo123', name: 'Martin Testovací' },
]

async function seed() {
  for (const user of TEST_USERS) {
    const result = await auth.api.signUpEmail({ body: user })
    console.log('✅ Vytvořen:', result.user.email)
  }
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌ Seed selhal:', err)
  process.exit(1)
})