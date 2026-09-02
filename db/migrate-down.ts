import * as path from 'path'
import { promises as fs } from 'fs'
import { Migrator, FileMigrationProvider } from 'kysely/migration'
import { db } from './index'

async function migrateDown() {
  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder: path.join(__dirname, 'migrations'),
    }),
  })

  const { error, results } = await migrator.migrateDown()

  for (const it of results ?? []) {
    if (it.status === 'Success') {
      console.log(`✅ rollback migrace "${it.migrationName}" proběhl úspěšně`)
    } else if (it.status === 'Error') {
      console.error(`❌ rollback migrace "${it.migrationName}" selhal`)
    }
  }

  if (error) {
    console.error('Rollback selhal:')
    console.error(error)
    process.exit(1)
  }

  await db.destroy()
}

migrateDown()