const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const BATCH_SIZE = 10;
const TOTAL_POKEMON = 151;
const BASE_URL = 'https://pokeapi.co/api/v2';

async function fetchPokemon(id) {
  const res = await axios.get(`${BASE_URL}/pokemon/${id}`);
  const p = res.data;

  return {
    id: p.id,
    name: p.name,
    type1: p.types[0].type.name,
    type2: p.types[1]?.type.name || null,
    hp: p.stats.find(s => s.stat.name === 'hp').base_stat,
    attack: p.stats.find(s => s.stat.name === 'attack').base_stat,
    defense: p.stats.find(s => s.stat.name === 'defense').base_stat,
    speed: p.stats.find(s => s.stat.name === 'speed').base_stat,
    height: p.height,
    weight: p.weight,
    imageUrl:
      p.sprites.front_default ||
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`,
  };
}

async function main() {
  console.log('🚀 Starting ETL...');

  const batches = Math.ceil(TOTAL_POKEMON / BATCH_SIZE);
  let loaded = 0;

  for (let batch = 0; batch < batches; batch++) {
    const start = batch * BATCH_SIZE + 1;
    const end = Math.min(start + BATCH_SIZE - 1, TOTAL_POKEMON);

    console.log(`🔄 Fetching batch ${batch + 1} (${start}-${end})...`);

    const promises = [];
    for (let id = start; id <= end; id++) {
      promises.push(fetchPokemon(id));
    }

    const results = await Promise.allSettled(promises);

    const pokemon = [];
    for (const result of results) {
      if (result.status === 'fulfilled') {
        pokemon.push(result.value);
      } else {
        console.error(`❌ Error fetching pokemon: ${result.reason.message}`);
      }
    }

    console.log(`💾 Saving batch ${batch + 1}...`);

    for (const p of pokemon) {
      try {
        await prisma.pokemon.upsert({
          where: { id: p.id },
          update: p,
          create: p,
        });
        loaded++;
      } catch (err) {
        console.error(`❌ Error saving ${p.name}: ${err.message}`);
      }
    }

    // pequeña pausa entre batches para no saturar la API
    if (batch < batches - 1) {
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }

  console.log(`✅ Done: ${loaded} pokemon loaded`);
}

main()
  .catch(err => {
    console.error('💥 ETL failed:', err.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
