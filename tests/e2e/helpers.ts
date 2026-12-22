import type { Page } from '@playwright/test';

export async function openGame(page: Page, samples: number[]) {
  await page.clock.install();
  await page.addInitScript((values: number[]) => {
    let index = 0;
    Math.random = () => values[Math.min(index++, values.length - 1)];
  }, samples);
  await page.goto('./');
}
