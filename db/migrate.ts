import * as path from 'path'
import { promises as fs } from 'fs'
import { Migrator, FileMigrationProvider } from 'kysely/migration'
import { db } from './index'

async function migrateToLatest() {
  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder: path.join(__dirname, 'migrations'),
    }),
  })

  const { error, results } = await migrator.migrateToLatest()

  for (const it of results ?? []) {
    if (it.status === 'Success') {
      console.log(`✅ migrace "${it.migrationName}" proběhla úspěšně`)
    } else if (it.status === 'Error') {
      console.error(`❌ migrace "${it.migrationName}" selhala`)
    }
  }

  if (error) {
    console.error('Migrace selhaly:')
    console.error(error)
    process.exit(1)
  }

  await db.destroy()
}

migrateToLatest()