import { test, expect } from '@playwright/test';

const TARGET_URL = process.env.TEST_URL || 'http://localhost:5173';

test.describe('Keyboard Navigation & Focus Management', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto(TARGET_URL);
    });

    test('should navigate and interact with the asset catalog using keyboard', async ({ page }) => {

        // 1. Verify keyboard activation on the non-semantic accordion header does NOT open it
        const catalogHeader = page.locator('.accordion-header', { hasText: 'Full Asset Catalog Table' });
        await catalogHeader.focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('.data-table')).toBeHidden();

        // Open via mouse click as a baseline user would have to do here
        await catalogHeader.click();
        await expect(page.locator('.data-table tbody tr').first()).toBeVisible();

        // 2. Test reaching and activating the first Inspect <button> via Tab + Enter
        const firstInspectBtn = page.locator('.data-table tbody tr').first().getByRole('button', { name: 'Inspect' });
        let reachedInspect = false;
        for (let i = 0; i < 40; i++) {
            await page.keyboard.press('Tab');
            if (await firstInspectBtn.evaluate((el) => document.activeElement === el)) {
                reachedInspect = true;
                break;
            }
        }
        expect(reachedInspect, 'Expected Tab to reach first Inspect button').toBe(true);
        await page.keyboard.press('Enter');

        const modalHeading = page.getByRole('heading', { name: 'Asset Inspection Details' });
        await expect(modalHeading).toBeVisible();

        // 3. Check whether Escape closes the modal (expected to fail/remain open in unoptimized CSR)
        await page.keyboard.press('Escape');
        const closedByEscape = await modalHeading.isHidden();
        console.log('Modal closed on Escape:', closedByEscape);

        // Close via Close Window button and record post-close focus
        await page.getByRole('button', { name: 'Close Window' }).click();
        await expect(modalHeading).toBeHidden();
        const postCloseFocusTag = await page.evaluate(() => document.activeElement?.tagName || 'NONE');
        console.log('Active element after closing modal:', postCloseFocusTag);
    })
});
