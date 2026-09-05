import { fetchGameDetail } from '../lib/bgg'

async function test() {
  const game = await fetchGameDetail(192135) // Too Many Bones
  console.log(game)
}

test().catch(console.error)