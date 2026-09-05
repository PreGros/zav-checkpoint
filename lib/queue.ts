import { Queue } from 'bullmq'
import { redisConnection } from './redis'

export const bggEnrichmentQueue = new Queue('bgg-enrichment', {
  connection: redisConnection,
})

export async function scheduleEnrichment() {
  await bggEnrichmentQueue.upsertJobScheduler(
    'bgg-enrichment-scheduler',
    {
      every: 10_000,
    },
    {
      name: 'enrich-batch',
      data: {},
    }
  )
}