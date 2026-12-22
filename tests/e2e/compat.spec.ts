import { expect, test } from '@playwright/test';

async function openGame(
  page: import('@playwright/test').Page,
  samples: number[],
) {
  await page.clock.install();
  await page.addInitScript((values: number[]) => {
    let index = 0;
    Math.random = () => values[Math.min(index++, values.length - 1)];
  }, samples);
  await page.goto('/');
}

test('initial keyboard gameplay reaches Game Over', async ({ page }) => {
  await openGame(page, [227.5 / 397, 0]);
  await expect(page.getByRole('status')).toHaveText('Ready');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.keyboard.press('ArrowDown');
  await page.clock.runFor(200);
  await expect(page.locator('#score')).toHaveText('10');
  await page.clock.runFor(190 * 9);
  await expect(page.getByRole('status')).toHaveText('Game Over');
});

test('best score persists through restart and reload', async ({ page }) => {
  await openGame(page, [208.5 / 397]);
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.clock.runFor(200);
  await expect(page.locator('#best-score')).toHaveText('10');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#best-score')).toHaveText('10');
  await page.reload();
  await expect(page.locator('#best-score')).toHaveText('10');
});
