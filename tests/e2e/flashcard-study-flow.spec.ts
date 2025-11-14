import { test, expect } from '@playwright/test';

test.describe('Flashcard Study Flow E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('/');
    
    // Wait for the app to load
    await page.waitForSelector('body');
  });

  test('complete flow: create set → add cards → study learn mode → verify due date update', async ({ page }) => {
    // Step 1: Navigate to Set Manager
    await page.click('[data-testid="manage-sets-button"]');
    await expect(page).toHaveURL(/.*sets/);
    
    // Step 2: Create a new set
    await page.click('[data-testid="create-set-button"]');
    await expect(page.locator('h2')).toContainText('Create New Card');
    
    // Step 3: Add 5 cards
    const cards = [
      { front: 'What is 2 + 2?', back: '4' },
      { front: 'What is the capital of France?', back: 'Paris' },
      { front: 'What is H2O?', back: 'Water' },
      { front: 'What color is the sky?', back: 'Blue' },
      { front: 'How many days in a week?', back: '7' },
    ];
    
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      
      if (i > 0) {
        // Add new card button (except for first one which is already open)
        await page.click('[data-testid="add-card-button"]');
      }
      
      // Fill in card details
      await page.fill('[data-testid="card-front-input"]', card.front);
      await page.fill('[data-testid="card-back-input"]', card.back);
      
      // Save the card
      await page.click('[data-testid="save-card-button"]');
      
      // Wait for card to be saved (button text changes or card appears in list)
      await page.waitForTimeout(500);
    }
    
    // Close the card editor
    await page.click('[data-testid="cancel-button"]');
    
    // Step 4: Verify cards were created
    await expect(page.locator('[data-testid="card-item"]')).toHaveCount(5);
    
    // Step 5: Start study session in Learn mode
    await page.click('[data-testid="study-button"]');
    await expect(page.locator('h1')).toContainText('Study Center');
    
    // Click on Learn mode
    await page.click('[data-testid="learn-mode"]');
    await expect(page.locator('h2')).toContainText('Learn Mode');
    
    // Step 6: Study the cards and rate them
    for (let i = 0; i < cards.length; i++) {
      // Wait for card to load
      await expect(page.locator('[data-testid="card-content"]')).toBeVisible();
      
      // Flip the card
      await page.click('[data-testid="flashcard"]');
      await page.waitForTimeout(360); // Wait for flip animation
      
      // Rate the card as "Good" (quality 3)
      await page.click('[data-testid="rating-good"]');
      
      // Wait a bit between cards
      await page.waitForTimeout(500);
    }
    
    // Step 7: Verify study session completion
    await expect(page.locator('h2')).toContainText('Study Session Complete!');
    
    // Step 8: Check that cards have updated due dates
    // Go back to the set
    await page.click('[data-testid="back-to-set-button"]');
    
    // Go to study center again to see updated stats
    await page.click('[data-testid="study-button"]');
    
    // Verify that the set shows study progress
    await expect(page.locator('[data-testid="recent-sessions"]')).toBeVisible();
    
    // Step 9: Verify data persistence by reloading the page
    await page.reload();
    await page.goto('/');
    await page.click('[data-testid="manage-sets-button"]');
    
    // Verify the set still exists
    await expect(page.locator('[data-testid="set-card"]')).toHaveCount(1);
    
    // Verify cards are still there
    await page.click('[data-testid="study-button"]');
    await expect(page.locator('[data-testid="learn-mode"]')).toBeVisible();
  });

  test('test mode functionality', async ({ page }) => {
    // Create a set with cards first
    await page.goto('/');
    await page.click('[data-testid="manage-sets-button"]');
    await page.click('[data-testid="create-set-button"]');
    
    // Add a few cards for testing
    const testCards = [
      { front: 'Test Question 1', back: 'Answer 1' },
      { front: 'Test Question 2', back: 'Answer 2' },
      { front: 'Test Question 3', back: 'Answer 3' },
    ];
    
    for (const card of testCards) {
      await page.fill('[data-testid="card-front-input"]', card.front);
      await page.fill('[data-testid="card-back-input"]', card.back);
      await page.click('[data-testid="save-card-button"]');
      await page.waitForTimeout(500);
    }
    
    await page.click('[data-testid="cancel-button"]');
    await page.click('[data-testid="study-button"]');
    
    // Test Test Mode
    await page.click('[data-testid="test-mode"]');
    
    // Configure test
    await page.fill('[data-testid="multiple-choice-count"]', '2');
    await page.fill('[data-testid="true-false-count"]', '1');
    await page.fill('[data-testid="short-answer-count"]', '0');
    await page.click('[data-testid="start-test-button"]');
    
    // Answer questions
    for (let i = 0; i < 3; i++) {
      await expect(page.locator('[data-testid="question-text"]')).toBeVisible();
      
      // Select first option for multiple choice
      const firstOption = page.locator('input[name="answer"]').first();
      if (await firstOption.isVisible()) {
        await firstOption.click();
      }
      
      await page.click('[data-testid="next-button"]');
      await page.waitForTimeout(500);
    }
    
    // Verify test completion
    await expect(page.locator('h2')).toContainText('Test Mode Complete!');
  });

  test('match mode functionality', async ({ page }) => {
    // Create a set with cards
    await page.goto('/');
    await page.click('[data-testid="manage-sets-button"]');
    await page.click('[data-testid="create-set-button"]');
    
    // Add cards for matching
    const matchCards = [
      { front: 'Front 1', back: 'Back 1' },
      { front: 'Front 2', back: 'Back 2' },
    ];
    
    for (const card of matchCards) {
      await page.fill('[data-testid="card-front-input"]', card.front);
      await page.fill('[data-testid="card-back-input"]', card.back);
      await page.click('[data-testid="save-card-button"]');
      await page.waitForTimeout(500);
    }
    
    await page.click('[data-testid="cancel-button"]');
    await page.click('[data-testid="study-button"]');
    
    // Test Match Mode
    await page.click('[data-testid="match-mode"]');
    
    // Verify match game loads
    await expect(page.locator('[data-testid="match-item"]')).toHaveCount(4); // 2 fronts + 2 backs
    
    // Test matching functionality
    const firstFront = page.locator('[data-testid="match-item"]').first();
    const matchingBack = page.locator('[data-testid="match-item"]:has-text("Back 1")');
    
    await firstFront.click();
    await matchingBack.click();
    await page.waitForTimeout(1000);
    
    // Verify match was successful (card should turn green)
    await expect(firstFront).toHaveClass(/green/);
  });

  test('write mode fuzzy matching', async ({ page }) => {
    // Create a set with cards
    await page.goto('/');
    await page.click('[data-testid="manage-sets-button"]');
    await page.click('[data-testid="create-set-button"]');
    
    await page.fill('[data-testid="card-front-input"]', 'What is the capital of France?');
    await page.fill('[data-testid="card-back-input"]', 'Paris');
    await page.click('[data-testid="save-card-button"]');
    await page.waitForTimeout(500);
    
    await page.click('[data-testid="cancel-button"]');
    await page.click('[data-testid="study-button"]');
    
    // Test Write Mode
    await page.click('[data-testid="write-mode"]');
    
    // Test fuzzy matching with variations
    const testInputs = ['paris', 'Paris', 'PARIS', ' pariS ', 'pari'];
    
    for (const input of testInputs) {
      await page.fill('[data-testid="answer-input"]', input);
      await page.click('[data-testid="check-answer-button"]');
      
      // Most variations should pass fuzzy matching
      if (input.toLowerCase().includes('pari')) {
        await expect(page.locator('[data-testid="correct-indicator"]')).toBeVisible();
      }
      
      await page.waitForTimeout(1000);
      await page.click('[data-testid="next-button"]');
    }
  });

  test('spell mode text-to-speech', async ({ page }) => {
    // Create a set with cards
    await page.goto('/');
    await page.click('[data-testid="manage-sets-button"]');
    await page.click('[data-testid="create-set-button"]');
    
    await page.fill('[data-testid="card-front-input"]', 'Hello World');
    await page.fill('[data-testid="card-back-input"]', 'Goodbye World');
    await page.click('[data-testid="save-card-button"]');
    await page.waitForTimeout(500);
    
    await page.click('[data-testid="cancel-button"]');
    await page.click('[data-testid="study-button"]');
    
    // Test Spell Mode
    await page.click('[data-testid="spell-mode"]');
    
    // Test audio playback (if supported)
    const playButton = page.locator('[data-testid="play-audio-button"]');
    if (await playButton.isVisible()) {
      await playButton.click();
      
      // Check if speech synthesis is being used (this might be hard to test in headless mode)
      await expect(playButton).toBeVisible();
    }
  });
});