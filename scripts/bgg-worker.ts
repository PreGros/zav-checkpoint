import { Worker } from 'bullmq'
import { redisConnection } from '../lib/redis'
import { enrichBatch } from '../lib/bgg-import'
import { scheduleEnrichment } from '../lib/queue'

const worker = new Worker(
  'bgg-enrichment',
  async () => {
    await enrichBatch()
  },
  { connection: redisConnection }
)

worker.on('completed', () => console.log('✅ Job dokončen'))
worker.on('failed', (job, err) => console.error('❌ Job selhal:', err))

scheduleEnrichment().then(() => {
  console.log('🚀 BGG enrichment worker běží, fronta naplánována (každých 10s)')
})