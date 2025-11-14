import { Set, Card } from '../src/lib/types';

export const exampleSets: Set[] = [
  {
    id: 'set_example_capitals_1700000000000_abc123',
    title: 'World Capitals',
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
    lastStudiedAt: 1700000000000,
    cardIds: [
      'card_capital_paris_1700000000000_def456',
      'card_capital_london_1700000000000_ghi789',
      'card_capital_berlin_1700000000000_jkl012',
      'card_capital_madrid_1700000000000_mno345',
      'card_capital_rome_1700000000000_pqr678',
    ],
  },
  {
    id: 'set_example_programming_1700000001000_stu901',
    title: 'Programming Concepts',
    createdAt: 1700000001000,
    updatedAt: 1700000001000,
    lastStudiedAt: 1700000001000,
    cardIds: [
      'card_prog_variable_1700000001000_vwx234',
      'card_prog_function_1700000001000_yza567',
      'card_prog_array_1700000002000_bcd890',
    ],
  },
  {
    id: 'set_example_science_1700000002000_efg123',
    title: 'Basic Science',
    createdAt: 1700000002000,
    updatedAt: 1700000002000,
    lastStudiedAt: 1700000002000,
    cardIds: [
      'card_sci_h2o_1700000002000_hij456',
      'card_sci_photosynthesis_1700000002000_klm789',
      'card_sci_gravity_1700000003000_nop012',
      'card_sci_atoms_1700000003000_qrs345',
    ],
  },
];

export const exampleCards: Card[] = [
  // World Capitals
  {
    id: 'card_capital_paris_1700000000000_def456',
    setId: 'set_example_capitals_1700000000000_abc123',
    front: '<p>What is the capital of <strong>France</strong>?</p>',
    back: '<p><em>Paris</em> is the capital and largest city of France.</p>',
    tags: ['geography', 'europe'],
    createdAt: 1700000000000,
    due: 1700086400000, // Due next day
    srsData: {
      easeFactor: 2.5,
      interval: 1,
      repetitions: 1,
      nextReview: 1700086400000,
      quality: 4,
    },
  },
  {
    id: 'card_capital_london_1700000000000_ghi789',
    setId: 'set_example_capitals_1700000000000_abc123',
    front: '<p>What is the capital of the <strong>United Kingdom</strong>?</p>',
    back: '<p><em>London</em> is the capital city of England and the United Kingdom.</p>',
    tags: ['geography', 'europe'],
    createdAt: 1700000000000,
    due: 1700172800000, // Due in 2 days
    srsData: {
      easeFactor: 2.6,
      interval: 6,
      repetitions: 2,
      nextReview: 1700172800000,
      quality: 4,
    },
  },
  {
    id: 'card_capital_berlin_1700000000000_jkl012',
    setId: 'set_example_capitals_1700000000000_abc123',
    front: '<p>What is the capital of <strong>Germany</strong>?</p>',
    back: '<p><em>Berlin</em> is the capital and largest city of Germany.</p>',
    tags: ['geography', 'europe'],
    createdAt: 1700000000000,
    due: 1700259200000, // Due in 3 days
    srsData: {
      easeFactor: 2.4,
      interval: 3,
      repetitions: 3,
      nextReview: 1700259200000,
      quality: 3,
    },
  },
  {
    id: 'card_capital_madrid_1700000000000_mno345',
    setId: 'set_example_capitals_1700000000000_abc123',
    front: '<p>What is the capital of <strong>Spain</strong>?</p>',
    back: '<p><em>Madrid</em> is the capital and most populous city of Spain.</p>',
    tags: ['geography', 'europe'],
    createdAt: 1700000000000,
    due: 1700432000000, // Due in 5 days
    srsData: {
      easeFactor: 2.8,
      interval: 5,
      repetitions: 4,
      nextReview: 1700432000000,
      quality: 5,
    },
  },
  {
    id: 'card_capital_rome_1700000000000_pqr678',
    setId: 'set_example_capitals_1700000000000_abc123',
    front: '<p>What is the capital of <strong>Italy</strong>?</p>',
    back: '<p><em>Rome</em> is the capital city of Italy.</p>',
    tags: ['geography', 'europe'],
    createdAt: 1700000000000,
    due: 1700864000000, // Due in 10 days
    srsData: {
      easeFactor: 3.0,
      interval: 10,
      repetitions: 5,
      nextReview: 1700864000000,
      quality: 5,
    },
  },

  // Programming Concepts
  {
    id: 'card_prog_variable_1700000001000_vwx234',
    setId: 'set_example_programming_1700000001000_stu901',
    front: '<p>What is a <strong>variable</strong> in programming?</p>',
    back: '<p>A variable is a <strong>storage location</strong> with an associated name (an identifier) that contains some known or unknown quantity of information referred to as a value.</p>',
    tags: ['programming', 'basics'],
    createdAt: 1700000001000,
    due: 1700000001000, // Due now (new card)
  },
  {
    id: 'card_prog_function_1700000001000_yza567',
    setId: 'set_example_programming_1700000001000_stu901',
    front: '<p>What is a <strong>function</strong> in programming?</p>',
    back: '<p>A function is a <strong>block of organized, reusable code</strong> that is used to perform a single, related action.</p>',
    tags: ['programming', 'basics'],
    createdAt: 1700000001000,
    due: 1700000001000, // Due now (new card)
  },
  {
    id: 'card_prog_array_1700000002000_bcd890',
    setId: 'set_example_programming_1700000001000_stu901',
    front: '<p>What is an <strong>array</strong> in programming?</p>',
    back: '<p>An array is a <strong>data structure</strong> consisting of a collection of elements, each identified by at least one array index or key.</p>',
    tags: ['programming', 'data-structures'],
    createdAt: 1700000002000,
    due: 1700000002000, // Due now (new card)
  },

  // Basic Science
  {
    id: 'card_sci_h2o_1700000002000_hij456',
    setId: 'set_example_science_1700000002000_efg123',
    front: '<p>What is the chemical formula for <strong>water</strong>?</p>',
    back: '<p>The chemical formula for water is <strong>H₂O</strong>, representing two hydrogen atoms bonded to one oxygen atom.</p>',
    tags: ['science', 'chemistry'],
    createdAt: 1700000002000,
    due: 1700000002000, // Due now (new card)
  },
  {
    id: 'card_sci_photosynthesis_1700000002000_klm789',
    setId: 'set_example_science_1700000002000_efg123',
    front: '<p>What is <strong>photosynthesis</strong>?</p>',
    back: '<p>Photosynthesis is the process by which <strong>green plants</strong> and some other organisms use sunlight to synthesize foods from carbon dioxide and water.</p>',
    tags: ['science', 'biology'],
    createdAt: 1700000002000,
    due: 1700000002000, // Due now (new card)
  },
  {
    id: 'card_sci_gravity_1700000003000_nop012',
    setId: 'set_example_science_1700000002000_efg123',
    front: '<p>What is <strong>gravity</strong>?</p>',
    back: '<p>Gravity is a <strong>natural force</strong> that attracts objects toward each other. On Earth, gravity gives weight to physical objects.</p>',
    tags: ['science', 'physics'],
    createdAt: 1700000003000,
    due: 1700000003000, // Due now (new card)
  },
  {
    id: 'card_sci_atoms_1700000003000_qrs345',
    setId: 'set_example_science_1700000002000_efg123',
    front: '<p>What are <strong>atoms</strong>?</p>',
    back: '<p>Atoms are the <strong>basic units</strong> of matter and the defining structure of elements. They consist of a nucleus surrounded by electrons.</p>',
    tags: ['science', 'chemistry'],
    createdAt: 1700000003000,
    due: 1700000003000, // Due now (new card)
  },
];

// Export a function to load this data into storage
export async function loadExampleData() {
  const { storage } = await import('../src/lib/storage');
  
  // Clear existing data
  await storage.clearAllData();
  
  // Load example sets and cards
  for (const set of exampleSets) {
    await storage.createSet({
      title: set.title,
      cardIds: set.cardIds,
    });
  }
  
  for (const card of exampleCards) {
    await storage.createCard({
      setId: card.setId,
      front: card.front,
      back: card.back,
      tags: card.tags,
      due: card.due,
      srsData: card.srsData,
    });
  }
  
  console.log('Example data loaded successfully!');
}

// Export a function to get a specific example set
export function getExampleSet(setId: string): Set | undefined {
  return exampleSets.find(set => set.id === setId);
}

// Export a function to get cards for a specific example set
export function getExampleCards(setId: string): Card[] {
  return exampleCards.filter(card => card.setId === setId);
}

// Export the World Capitals set as the primary example
export const worldCapitalsSet = exampleSets[0];
export const worldCapitalsCards = exampleCards.filter(card => card.setId === worldCapitalsSet.id);