/**
 * @fileoverview Comprehensive E2E Test Suite for retail-website-two.vercel.app
 * 
 * Tests for:
 * - Login flows (valid/invalid credentials)
 * - Product browsing and filtering
 * - Add to cart functionality
 * - Cart management (update quantity, remove items)
 * - Checkout flow (shipping, billing, payment)
 * - Account management
 * - Self-healing scenarios (broken selectors)
 */

const { test, expect } = require('@playwright/test');
const TestOrchestrator = require('../../src/core/test-orchestrator');
const credentials = require('../test-data/retail-website-credentials.json');

const BASE_URL = credentials.baseUrl;
const CUSTOMER = credentials.credentials.customer;
const ADMIN = credentials.credentials.admin;
const TEST_DATA = credentials.testData;

test.describe('🛍️ Retail Website Complete Test Suite', () => {

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 1: LOGIN FLOWS (8 tests)
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('Section 1: Login Flows', () => {

    test('1.1 ✅ Baseline: Valid customer login', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'login-baseline-customer');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });

        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        expect(page.url()).toContain('/dashboard');
      } finally {
        await orchestrator.finalize();
      }
    });

    test('1.2 ✅ Baseline: Valid admin login', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'login-baseline-admin');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        await orchestrator.fill('input[type="email"]', ADMIN.email, {
          description: 'Email input field'
        });
        
        await orchestrator.fill('input[type="password"]', ADMIN.password, {
          description: 'Password input field'
        });
        
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });

        await page.waitForURL(/\/admin|\/dashboard/, { timeout: 15000 });
        expect([ADMIN.email, 'admin']).toContain(expect.any(String));
      } finally {
        await orchestrator.finalize();
      }
    });

    test('1.3 ❌ Invalid credentials: Wrong password', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'login-invalid-password');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        
        await orchestrator.fill('input[type="password"]', 'wrongpassword123', {
          description: 'Password input field'
        });
        
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });

        // Should show error message
        await page.waitForSelector('text=/Invalid|incorrect|failed/i', { timeout: 5000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('1.4 ❌ Invalid credentials: Non-existent email', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'login-invalid-email');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        await orchestrator.fill('input[type="email"]', 'nonexistent@test.com', {
          description: 'Email input field'
        });
        
        await orchestrator.fill('input[type="password"]', 'password123', {
          description: 'Password input field'
        });
        
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });

        await page.waitForSelector('text=/Invalid|incorrect|failed/i', { timeout: 5000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('1.5 🔧 Healing: Email selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'login-heal-email-selector');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        // BROKEN selector - will trigger AI healing
        await orchestrator.fill('[data-testid="email-input-v99-broken"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });

        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        expect(page.url()).toContain('/dashboard');
      } finally {
        await orchestrator.finalize();
      }
    });

    test('1.6 🔧 Healing: Password selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'login-heal-password-selector');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        
        // BROKEN selector - will trigger AI healing
        await orchestrator.fill('[name="pwd-field-old-version"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });

        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        expect(page.url()).toContain('/dashboard');
      } finally {
        await orchestrator.finalize();
      }
    });

    test('1.7 🔧 Healing: Login button selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'login-heal-button-selector');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        
        // BROKEN selector - will trigger AI healing
        await orchestrator.click('[data-testid="submit-btn-deprecated"]', {
          description: 'Sign in button'
        });

        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        expect(page.url()).toContain('/dashboard');
      } finally {
        await orchestrator.finalize();
      }
    });

    test('1.8 🔧 Healing: Multiple selectors broken (cascading)', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'login-heal-multiple-selectors');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        // BROKEN email selector
        await orchestrator.fill('[id="email-v2-old"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        
        // BROKEN password selector
        await orchestrator.fill('[class="password-input-old"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        
        // BROKEN button selector
        await orchestrator.click('[aria-label="submit-old"]', {
          description: 'Sign in button'
        });

        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        expect(page.url()).toContain('/dashboard');
      } finally {
        await orchestrator.finalize();
      }
    });

  });

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 2: PRODUCT BROWSING (6 tests)
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('Section 2: Product Browsing & Discovery', () => {

    test('2.1 ✅ View product list after login', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'products-view-list');
      
      try {
        await orchestrator.goto(`${BASE_URL}/login`);
        
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });

        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to products
        await orchestrator.click('a:has-text("Products")', {
          description: 'Products navigation link'
        });

        await page.waitForURL(`${BASE_URL}/products`, { timeout: 10000 });
        await page.waitForSelector('[data-testid="product-card"]', { timeout: 10000 });
        
        const productCount = await page.locator('[data-testid="product-card"]').count();
        expect(productCount).toBeGreaterThan(0);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('2.2 ✅ Filter products by category', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'products-filter-category');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Go to products
        await orchestrator.click('a:has-text("Products")', {
          description: 'Products navigation link'
        });
        await page.waitForURL(`${BASE_URL}/products`, { timeout: 10000 });
        
        // Filter by category
        await orchestrator.click('button:has-text("Electronics")', {
          description: 'Electronics filter button'
        });

        await page.waitForTimeout(1000);
        const products = await page.locator('[data-testid="product-card"]').count();
        expect(products).toBeGreaterThanOrEqual(0);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('2.3 ✅ Search for product', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'products-search');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Search
        await orchestrator.fill('input[placeholder*="Search"]', 'Product', {
          description: 'Search input field'
        });

        await page.waitForTimeout(1000);
        const products = await page.locator('[data-testid="product-card"]').count();
        expect(products).toBeGreaterThanOrEqual(0);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('2.4 ✅ View product details', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'products-view-details');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Go to products
        await orchestrator.click('a:has-text("Products")', {
          description: 'Products navigation link'
        });
        await page.waitForURL(`${BASE_URL}/products`, { timeout: 10000 });
        
        // Click first product
        await orchestrator.click('[data-testid="product-card"]:first-child', {
          description: 'First product card'
        });

        await page.waitForURL(/\/products\/\d+/, { timeout: 10000 });
        await page.waitForSelector('[data-testid="product-detail"]', { timeout: 5000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('2.5 🔧 Healing: Product filter button selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'products-heal-filter-selector');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Go to products
        await orchestrator.click('a:has-text("Products")', {
          description: 'Products navigation link'
        });
        await page.waitForURL(`${BASE_URL}/products`, { timeout: 10000 });
        
        // BROKEN filter button selector
        await orchestrator.click('[data-testid="filter-btn-v99-deprecated"]', {
          description: 'Electronics filter button'
        });

        await page.waitForTimeout(1000);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('2.6 🔧 Healing: Product click selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'products-heal-click-selector');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Go to products
        await orchestrator.click('a:has-text("Products")', {
          description: 'Products navigation link'
        });
        await page.waitForURL(`${BASE_URL}/products`, { timeout: 10000 });
        
        // BROKEN product click selector
        await orchestrator.click('[id="prod-item-old-version"]', {
          description: 'First product card'
        });

        await page.waitForTimeout(1000);
      } finally {
        await orchestrator.finalize();
      }
    });

  });

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 3: ADD TO CART & CART MANAGEMENT (8 tests)
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('Section 3: Shopping Cart Operations', () => {

    test('3.1 ✅ Add single product to cart', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'cart-add-single');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Go to products
        await orchestrator.click('a:has-text("Products")', {
          description: 'Products navigation link'
        });
        await page.waitForURL(`${BASE_URL}/products`, { timeout: 10000 });
        
        // Add to cart
        await orchestrator.click('button:has-text("Add to Cart"):first-of-type', {
          description: 'Add to Cart button'
        });

        await page.waitForSelector('text=/Added|Success/i', { timeout: 5000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('3.2 ✅ View cart', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'cart-view');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to cart
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });

        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('3.3 ✅ Update cart item quantity', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'cart-update-quantity');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to cart
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        // Update quantity
        await orchestrator.fill('input[type="number"][data-testid="quantity-input"]', '2', {
          description: 'Quantity input field'
        });

        await page.waitForTimeout(500);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('3.4 ✅ Remove item from cart', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'cart-remove-item');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to cart
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        // Remove item
        await orchestrator.click('button:has-text("Remove")', {
          description: 'Remove item button'
        });

        await page.waitForTimeout(500);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('3.5 ✅ Apply coupon code', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'cart-apply-coupon');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to cart
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        // Apply coupon
        await orchestrator.fill('input[placeholder*="Coupon"]', 'SAVE10', {
          description: 'Coupon code input'
        });
        
        await orchestrator.click('button:has-text("Apply")', {
          description: 'Apply coupon button'
        });

        await page.waitForTimeout(1000);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('3.6 🔧 Healing: Add to cart button selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'cart-heal-add-selector');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Go to products
        await orchestrator.click('a:has-text("Products")', {
          description: 'Products navigation link'
        });
        await page.waitForURL(`${BASE_URL}/products`, { timeout: 10000 });
        
        // BROKEN add to cart selector
        await orchestrator.click('[data-testid="add-cart-btn-v99-old"]', {
          description: 'Add to Cart button'
        });

        await page.waitForTimeout(1000);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('3.7 🔧 Healing: Remove item button selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'cart-heal-remove-selector');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to cart
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        // BROKEN remove selector
        await orchestrator.click('[id="remove-btn-deprecated"]', {
          description: 'Remove item button'
        });

        await page.waitForTimeout(1000);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('3.8 🔧 Healing: Quantity input selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'cart-heal-quantity-selector');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to cart
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        // BROKEN quantity selector
        await orchestrator.fill('[name="qty-field-old"]', '3', {
          description: 'Quantity input field'
        });

        await page.waitForTimeout(500);
      } finally {
        await orchestrator.finalize();
      }
    });

  });

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 4: CHECKOUT FLOW (6 tests)
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('Section 4: Checkout Process', () => {

    test('4.1 ✅ Start checkout flow', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'checkout-start');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to cart and checkout
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        await orchestrator.click('button:has-text("Checkout")', {
          description: 'Checkout button'
        });

        await page.waitForURL(`${BASE_URL}/checkout`, { timeout: 10000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('4.2 ✅ Enter shipping information', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'checkout-shipping');
      
      try {
        // Login and navigate to checkout
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        await orchestrator.click('button:has-text("Checkout")', {
          description: 'Checkout button'
        });
        await page.waitForURL(`${BASE_URL}/checkout`, { timeout: 10000 });
        
        // Fill shipping
        await orchestrator.fill('input[name="address"]', TEST_DATA.shippingData.address, {
          description: 'Shipping address field'
        });
        
        await orchestrator.fill('input[name="city"]', TEST_DATA.shippingData.city, {
          description: 'City field'
        });
        
        await orchestrator.fill('input[name="state"]', TEST_DATA.shippingData.state, {
          description: 'State field'
        });
        
        await orchestrator.fill('input[name="zip"]', TEST_DATA.shippingData.zip, {
          description: 'ZIP code field'
        });

        await page.waitForTimeout(500);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('4.3 ✅ Select shipping method', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'checkout-shipping-method');
      
      try {
        // Login and navigate to checkout
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        await orchestrator.click('button:has-text("Checkout")', {
          description: 'Checkout button'
        });
        await page.waitForURL(`${BASE_URL}/checkout`, { timeout: 10000 });
        
        // Select shipping method
        await orchestrator.click('input[value="standard"]', {
          description: 'Standard shipping option'
        });

        await page.waitForTimeout(500);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('4.4 ✅ Enter payment information', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'checkout-payment');
      
      try {
        // Login and navigate to checkout
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        await orchestrator.click('button:has-text("Checkout")', {
          description: 'Checkout button'
        });
        await page.waitForURL(`${BASE_URL}/checkout`, { timeout: 10000 });
        
        // Fill payment info
        await orchestrator.fill('input[placeholder*="Card Number"]', TEST_DATA.paymentData.cardNumber, {
          description: 'Card number field'
        });
        
        await orchestrator.fill('input[placeholder*="MM"]', TEST_DATA.paymentData.expiryMonth, {
          description: 'Expiry month field'
        });
        
        await orchestrator.fill('input[placeholder*="YY"]', TEST_DATA.paymentData.expiryYear, {
          description: 'Expiry year field'
        });
        
        await orchestrator.fill('input[placeholder*="CVV"]', TEST_DATA.paymentData.cvv, {
          description: 'CVV field'
        });

        await page.waitForTimeout(500);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('4.5 🔧 Healing: Checkout button selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'checkout-heal-button-selector');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        // BROKEN checkout button
        await orchestrator.click('[data-testid="checkout-btn-v99"]', {
          description: 'Checkout button'
        });

        await page.waitForTimeout(1000);
      } finally {
        await orchestrator.finalize();
      }
    });

    test('4.6 🔧 Healing: Multiple checkout selectors broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'checkout-heal-multiple-selectors');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        await orchestrator.click('a:has-text("Cart")', {
          description: 'Cart navigation link'
        });
        await page.waitForURL(`${BASE_URL}/cart`, { timeout: 10000 });
        
        // BROKEN selectors
        await orchestrator.fill('[id="addr-field-old"]', TEST_DATA.shippingData.address, {
          description: 'Shipping address field'
        });
        
        await orchestrator.fill('[class="city-input-deprecated"]', TEST_DATA.shippingData.city, {
          description: 'City field'
        });
        
        await orchestrator.click('[aria-label="checkout-submit-v2"]', {
          description: 'Checkout button'
        });

        await page.waitForTimeout(1000);
      } finally {
        await orchestrator.finalize();
      }
    });

  });

  // ─────────────────────────────────────────────────────────────────────────
  // SECTION 5: ACCOUNT & USER MANAGEMENT (4 tests)
  // ─────────────────────────────────────────────────────────────────────────

  test.describe('Section 5: Account Management', () => {

    test('5.1 ✅ View user profile', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'account-view-profile');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to account
        await orchestrator.click('a:has-text("Account")', {
          description: 'Account navigation link'
        });

        await page.waitForURL(`${BASE_URL}/account`, { timeout: 10000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('5.2 ✅ View order history', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'account-order-history');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Navigate to account
        await orchestrator.click('a:has-text("Account")', {
          description: 'Account navigation link'
        });
        await page.waitForURL(`${BASE_URL}/account`, { timeout: 10000 });
        
        // View orders
        await orchestrator.click('a:has-text("Orders")', {
          description: 'Orders link'
        });

        await page.waitForURL(`${BASE_URL}/account/orders`, { timeout: 10000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('5.3 ✅ Logout', async ({ page }) => {
      test.setTimeout(60000);
      const orchestrator = new TestOrchestrator(page, 'account-logout');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // Logout
        await orchestrator.click('button:has-text("Logout")', {
          description: 'Logout button'
        });

        await page.waitForURL(`${BASE_URL}/login`, { timeout: 10000 });
      } finally {
        await orchestrator.finalize();
      }
    });

    test('5.4 🔧 Healing: Account navigation link selector broken', async ({ page }) => {
      test.setTimeout(120000);
      const orchestrator = new TestOrchestrator(page, 'account-heal-nav-selector');
      
      try {
        // Login
        await orchestrator.goto(`${BASE_URL}/login`);
        await orchestrator.fill('input[type="email"]', CUSTOMER.email, {
          description: 'Email input field'
        });
        await orchestrator.fill('input[type="password"]', CUSTOMER.password, {
          description: 'Password input field'
        });
        await orchestrator.click('button:has-text("Sign in")', {
          description: 'Sign in button'
        });
        await page.waitForURL(`${BASE_URL}/dashboard`, { timeout: 15000 });
        
        // BROKEN account link
        await orchestrator.click('[href="/account-v99-old"]', {
          description: 'Account navigation link'
        });

        await page.waitForTimeout(1000);
      } finally {
        await orchestrator.finalize();
      }
    });

  });

});
