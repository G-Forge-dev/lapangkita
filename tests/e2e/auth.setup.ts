import { test } from '@playwright/test';
import { ADMIN, USER, login } from './helpers';

test('siapkan sesi user', async ({ page }) => {
    await login(page, USER);
    await page.context().storageState({ path: 'tests/e2e/.auth/user.json' });
});

test('siapkan sesi admin', async ({ page }) => {
    await login(page, ADMIN);
    await page.context().storageState({ path: 'tests/e2e/.auth/admin.json' });
});
