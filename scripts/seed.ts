import localforage from 'localforage';
import seedData from '../seed-data.json';

const DB_NAME = 'memora';
const DB_VERSION = 1;

const setsStore = localforage.createInstance({
  name: DB_NAME,
  storeName: 'sets',
  version: DB_VERSION,
});

const cardsStore = localforage.createInstance({
  name: DB_NAME,
  storeName: 'cards',
  version: DB_VERSION,
});

async function seed() {
  console.log('🌱 Seeding database...');
  
  await setsStore.setItem(seedData.set.id, seedData.set);
  console.log(`✓ Created set: ${seedData.set.title}`);
  
  for (const card of seedData.cards) {
    await cardsStore.setItem(card.id, card);
  }
  console.log(`✓ Created ${seedData.cards.length} cards`);
  
  console.log('✅ Database seeded successfully!');
  console.log('\nYou can now run "npm run dev" and see the sample data in your app.');
}

seed().catch(console.error);
