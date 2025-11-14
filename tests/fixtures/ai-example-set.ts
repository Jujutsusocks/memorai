import { Set, Card } from '../src/lib/types';
import { storage } from '../src/lib/storage';

// Example set with long note text placeholder for AI enhancement
export const aiExampleSet: Set = {
  id: 'set_ai_example_1700000000000_example123',
  title: 'AI Enhancement Example - Machine Learning Basics',
  createdAt: 1700000000000,
  updatedAt: 1700000000000,
  lastStudiedAt: 1700000000000,
  cardIds: [
    'card_ml_intro_1700000000000_abc456',
    'card_ml_types_1700000000000_def789',
    'card_ml_training_1700000000000_ghi012',
    'card_ml_neural_1700000000000_jkl345',
    'card_ml_applications_1700000000000_mno678',
  ],
};

export const aiExampleCards: Card[] = [
  {
    id: 'card_ml_intro_1700000000000_abc456',
    setId: 'set_ai_example_1700000000000_example123',
    front: '<h3>What is Machine Learning?</h3>',
    back: `<div>
      <p><strong>Machine Learning</strong> is a subset of artificial intelligence that focuses on the development of algorithms and statistical models that enable computer systems to improve their performance on a specific task through experience.</p>
      
      <h4>Key Concepts:</h4>
      <ul>
        <li><em>Data-driven</em> approach to problem solving</li>
        <li><em>Pattern recognition</em> and prediction</li>
        <li><em>Automated learning</em> without explicit programming</li>
        <li><em>Continuous improvement</em> with more data</li>
      </ul>
      
      <p><strong>Example:</strong> Email spam filters learn from user behavior to automatically classify incoming messages.</p>
    </div>`,
    tags: ['machine-learning', 'ai', 'basics', 'introduction'],
    createdAt: 1700000000000,
    due: 1700000000000,
    srsData: {
      easeFactor: 2.5,
      interval: 1,
      repetitions: 0,
      nextReview: 1700000000000,
      quality: 0,
    },
  },
  {
    id: 'card_ml_types_1700000000000_def789',
    setId: 'set_ai_example_1700000000000_example123',
    front: '<h3>What are the main types of Machine Learning?</h3>',
    back: `<div>
      <p>Machine Learning can be categorized into three main types based on the learning approach:</p>
      
      <ol>
        <li><strong>Supervised Learning:</strong> Learning from labeled training data where the algorithm learns input-output pairs. Examples: classification, regression.</li>
        
        <li><strong>Unsupervised Learning:</strong> Finding patterns in unlabeled data without predefined outputs. Examples: clustering, dimensionality reduction.</li>
        
        <li><strong>Reinforcement Learning:</strong> Learning through interaction with an environment, receiving rewards or penalties. Examples: game playing, robotics.</li>
      </ol>
      
      <p><em>Each type has different use cases and requires different approaches to data preparation and model evaluation.</em></p>
    </div>`,
    tags: ['machine-learning', 'types', 'supervised', 'unsupervised', 'reinforcement'],
    createdAt: 1700000000000,
    due: 1700000000000,
    srsData: {
      easeFactor: 2.5,
      interval: 1,
      repetitions: 0,
      nextReview: 1700000000000,
      quality: 0,
    },
  },
  {
    id: 'card_ml_training_1700000000000_ghi012',
    setId: 'set_ai_example_1700000000000_example123',
    front: '<h3>Describe the Machine Learning training process</h3>',
    back: `<div>
      <p>The ML training process involves several key phases:</p>
      
      <h4>1. Data Collection & Preparation</h4>
      <ul>
        <li>Gathering relevant training data</li>
        <li>Cleaning and preprocessing data</li>
        <li>Feature engineering and selection</li>
        <li>Splitting data into training/validation/test sets</li>
      </ul>
      
      <h4>2. Model Selection & Training</h4>
      <ul>
        <li>Choosing appropriate algorithm</li>
        <li>Initializing model parameters</li>
        <li>Iterative training on training data</li>
        <li>Hyperparameter tuning</li>
      </ul>
      
      <h4>3. Evaluation & Validation</h4>
      <ul>
        <li>Testing on validation data</li>
        <li>Measuring performance metrics</li>
        <li>Cross-validation for robustness</li>
        <li>Final testing on holdout test set</li>
      </ul>
      
      <h4>4. Deployment & Monitoring</h4>
      <ul>
        <li>Model deployment to production</li>
        <li>Continuous performance monitoring</li>
        <li>Periodic retraining with new data</li>
      </ul>
    </div>`,
    tags: ['machine-learning', 'training', 'data-preparation', 'model-evaluation'],
    createdAt: 1700000000000,
    due: 1700000000000,
    srsData: {
      easeFactor: 2.5,
      interval: 1,
      repetitions: 0,
      nextReview: 1700000000000,
      quality: 0,
    },
  },
  {
    id: 'card_ml_neural_1700000000000_jkl345',
    setId: 'set_ai_example_1700000000000_example123',
    front: '<h3>What are Neural Networks and how do they work?</h3>',
    back: `<div>
      <p><strong>Neural Networks</strong> are computing systems inspired by biological neural networks that constitute animal brains.</p>
      
      <h4>Basic Structure:</h4>
      <ul>
        <li><strong>Input Layer:</strong> Receives raw data/features</li>
        <li><strong>Hidden Layers:</strong> Process and transform data (can be multiple)</li>
        <li><strong>Output Layer:</strong> Produces final predictions/classifications</li>
        <li><strong>Connections:</strong> Weighted links between neurons</li>
        <li><strong>Activation Functions:</strong> Non-linear transformations at each neuron</li>
      </ul>
      
      <h4>Learning Process (Backpropagation):</h4>
      <ol>
        <li><strong>Forward Pass:</strong> Input data flows through network to produce output</li>
        <li><strong>Error Calculation:</strong> Compare output with actual target</li>
        <li><strong>Backward Pass:</strong> Propagate error backward through network</li>
        <li><strong>Weight Updates:</strong> Adjust connection weights to reduce error</li>
        <li><strong>Iteration:</strong> Repeat process with training data</li>
      </ol>
      
      <p><strong>Applications:</strong> Image recognition, natural language processing, game playing, autonomous vehicles.</p>
    </div>`,
    tags: ['neural-networks', 'deep-learning', 'backpropagation', 'ai-architecture'],
    createdAt: 1700000000000,
    due: 1700000000000,
    srsData: {
      easeFactor: 2.5,
      interval: 1,
      repetitions: 0,
      nextReview: 1700000000000,
      quality: 0,
    },
  },
  {
    id: 'card_ml_applications_1700000000000_mno678',
    setId: 'set_ai_example_1700000000000_example123',
    front: '<h3>What are real-world applications of Machine Learning?</h3>',
    back: `<div>
      <p>Machine Learning has numerous applications across various industries:</p>
      
      <h4>Healthcare</h4>
      <ul>
        <li><strong>Disease Diagnosis:</strong> Medical image analysis, symptom prediction</li>
        <li><strong>Drug Discovery:</strong> Identifying potential drug candidates</li>
        <li><strong>Personalized Medicine:</strong> Treatment recommendations based on patient data</li>
      </ul>
      
      <h4>Finance</h4>
      <ul>
        <li><strong>Fraud Detection:</strong> Identifying suspicious transactions</li>
        <li><strong>Risk Assessment:</strong> Credit scoring and loan approval</li>
        <li><strong>Algorithmic Trading:</strong> Market prediction and automated trading</li>
      </ul>
      
      <h4>Technology</h4>
      <ul>
        <li><strong>Recommendation Systems:</strong> Netflix, Amazon, Spotify suggestions</li>
        <li><strong>Search Engines:</strong> Google, Bing ranking algorithms</li>
        <li><strong>Voice Assistants:</strong> Siri, Alexa, Google Assistant</li>
        <li><strong>Autonomous Vehicles:</strong> Self-driving cars and drones</li>
      </ul>
      
      <h4>Other Industries</h4>
      <ul>
        <li><strong>Agriculture:</strong> Crop monitoring and yield prediction</li>
        <li><strong>Manufacturing:</strong> Quality control and predictive maintenance</li>
        <li><strong>Retail:</strong> Inventory management and customer analytics</li>
        <li><strong>Education:</strong> Personalized learning paths and assessment</li>
      </ul>
    </div>`,
    tags: ['applications', 'real-world', 'industry', 'use-cases'],
    createdAt: 1700000000000,
    due: 1700000000000,
    srsData: {
      easeFactor: 2.5,
      interval: 1,
      repetitions: 0,
      nextReview: 1700000000000,
      quality: 0,
    },
  },
];

// Function to load the AI example set into storage
export async function loadAIExampleSet() {
  // Create the set
  await storage.createSet({
    title: aiExampleSet.title,
    cardIds: aiExampleCards.map(card => card.id),
  });
  
  // Create all cards
  for (const card of aiExampleCards) {
    await storage.createCard({
      setId: aiExampleSet.id,
      front: card.front,
      back: card.back,
      tags: card.tags,
      due: card.due,
      srsData: card.srsData,
    });
  }
  
  console.log('AI Example Set loaded successfully!');
  console.log('This set contains detailed content that can be enhanced with AI features like:');
  console.log('- Automatic generation of related concepts');
  console.log('- Simplification of complex topics');
  console.log('- Generation of practice questions');
  console.log('- Creation of visual aids and examples');
  console.log('- Identification of key learning objectives');
}

export { aiExampleSet, aiExampleCards };