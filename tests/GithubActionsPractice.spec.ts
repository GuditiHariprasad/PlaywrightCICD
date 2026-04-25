import { test, expect } from '@playwright/test';

const SAUCE_DEMO_URL = 'https://www.saucedemo.com/';

test.describe('Sauce Labs Demo Website Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the website before each test
    await page.goto(SAUCE_DEMO_URL);
  });

  // Test 1: Login with valid credentials
  test('Test 1: Should login successfully with valid credentials', async ({ page }) => {
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Verify successful login by checking if products page is displayed
    await expect(page).toHaveURL(/.*inventory/);
    await expect(page.locator('[data-test="title"]')).toContainText('Products');
  });

  // Test 2: Login with invalid credentials should fail
  test('Test 2: Should fail login with invalid credentials', async ({ page }) => {
    await page.fill('[data-test="username"]', 'invalid_user');
    await page.fill('[data-test="password"]', 'invalid_password');
    await page.click('[data-test="login-button"]');

    // Verify error message is displayed
    const errorMessage = page.locator('[data-test="error"]');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('Username and password do not match1');
  });

  // Test 3: Add items to cart
  test('Test 3: Should add multiple items to the cart', async ({ page }) => {
    // Login first
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Add first item to cart
    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
    // Add second item to cart
    await page.click('[data-test="add-to-cart-sauce-labs-bolt-t-shirt"]');

    // Verify cart badge shows 2 items
    const cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(cartBadge).toContainText('2');
  });

  // Test 4: Remove items from cart
  test('Test 4: Should remove items from the cart', async ({ page }) => {
    // Login and add items to cart
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Add items
    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');
    await page.click('[data-test="add-to-cart-sauce-labs-bolt-t-shirt"]');

    // Go to cart
    await page.click('[data-test="shopping-cart-link"]');

    // Remove first item
    await page.click('[data-test="remove-sauce-labs-backpack"]');

    // Verify only 1 item remains in cart
    const cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    await expect(cartBadge).toContainText('1');
  });

  // Test 5: Verify sorting functionality
  test('Test 5: Should sort products by price (low to high)', async ({ page }) => {
    // Login
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Click on sort dropdown and select price low to high
    await page.click('[data-test="product-sort-container"]');
    await page.selectOption('[data-test="product-sort-container"]', 'lohi');

    // Verify products are sorted by price
    const prices = await page.locator('[data-test="inventory-item-price"]').allTextContents();
    const numericPrices = prices.map(p => parseFloat(p.replace('$', '')));
    
    for (let i = 0; i < numericPrices.length - 1; i++) {
      expect(numericPrices[i]).toBeLessThanOrEqual(numericPrices[i + 1]);
    }
  });

  // Test 6: Complete checkout process
  test('Test 6: Should complete checkout successfully', async ({ page }) => {
    // Login
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Add item to cart
    await page.click('[data-test="add-to-cart-sauce-labs-backpack"]');

    // Go to cart
    await page.click('[data-test="shopping-cart-link"]');

    // Checkout
    await page.click('[data-test="checkout"]');

    // Fill checkout information
    await page.fill('[data-test="firstName"]', 'John');
    await page.fill('[data-test="lastName"]', 'Doe');
    await page.fill('[data-test="postalCode"]', '12345');
    await page.click('[data-test="continue"]');

    // Finish checkout
    await page.click('[data-test="finish"]');

    // Verify order confirmation message
    const confirmMessage = page.locator('[data-test="complete-header"]');
    await expect(confirmMessage).toContainText('Thank you for your order');
  });

  // Test 7: Logout functionality
  test('Test 7: Should logout successfully', async ({ page }) => {
    // Login
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Click on menu button
    await page.click('[id="react-burger-menu-btn"]');

    // Click on logout
    await page.click('[data-test="logout-sidebar-link"]');

    // Verify we're back at login page
    await expect(page).toHaveURL(SAUCE_DEMO_URL);
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();
  });
});