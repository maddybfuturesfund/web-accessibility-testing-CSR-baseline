import { test, expect } from '@playwright/test';

const TARGET_URL = process.env.TEST_URL || 'http://localhost:5173';
const IS_UNOPTIMIZED = process.env.BUILD === 'unoptimized';
const headers = (page) => page.locator('.accordion-header');

test.describe('Keyboard Navigation & Focus Management', () => {
    test.beforeEach(async ({ page }) => {
        test.fail(IS_UNOPTIMIZED, 'This test is expected to fail in unoptimized CSR due to focus management issues. Header are <div onClick> with no tabindex or role)');
        await page.goto(TARGET_URL);
    });

    test('1. Page loads and initial focus is on the first interactive element', async ({ page }) => {
        await headers(page).first().focus();
        await expect(headers(page).first()).toBeFocused();
    });

    test('2. Tab through interactive elements and ensure focus moves correctly', async ({ page }) => {
        await headers(page).first().focus();
        for (let i = 0; i < 4; i++) {
            await page.keyboard.press('Tab');
            await expect(headers(page).nth(i + 1)).toBeFocused();
        }
    });

    test('3. Open accordion and check focus on content', async ({ page }) => {
        await headers(page).first().focus();
        await page.keyboard.press('Enter');
        const firstContent = page.locator('.accordion-content').first();
        await expect(firstContent).toBeVisible();
        await expect(firstContent).toBeFocused();
    });

    test('4. control: click into accordion and see content focus', async ({ page }) => {
        await headers(page).first().click();
        const firstContent = page.getByRole('button', { name: 'Simulate Real-time Log' })
        await page.keyboard.press('Tab');
        await expect(firstContent).toBeVisible();
        await expect(firstContent).toBeFocused();
    });


});
