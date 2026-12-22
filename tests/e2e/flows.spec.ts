import { expect, test } from '@playwright/test';
import { openGame } from './helpers';

const initialFood = 208.5 / 397;
const downFood = 227.5 / 397;
const nextCellFood = 208.5 / 396;

test('initial state and a keyboard round render food, score, and game over', async ({
  page,
}) => {
  await openGame(page, [downFood, 0]);
  await expect(page.getByRole('heading', { name: 'Snake Game' })).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Snake playing field' }),
  ).toBeVisible();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#best-score')).toHaveText('0');
  await expect(page.getByRole('status')).toHaveText('Ready');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Resume' })).toBeDisabled();

  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('button', { name: 'Start', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.clock.runFor(200);
  await expect(page.locator('#score')).toHaveText('10');
  await expect(page.locator('#best-score')).toHaveText('10');
  const headColor = await page.locator('canvas').evaluate((canvas) => {
    const board = canvas as HTMLCanvasElement;
    const context = board.getContext('2d')!;
    const x = Math.floor(((10 + 0.12) * board.width) / 20);
    const y = Math.floor(((11 + 0.12) * board.height) / 20);
    return Array.from(context.getImageData(x, y, 1, 1).data).slice(0, 3);
  });
  expect(headColor).toEqual([226, 255, 153]);
  await page.clock.runFor(190 * 9);
  await expect(page.getByRole('status')).toHaveText('Game Over');
});

test('pause, resume, restart, and hidden-tab pause are reflected in the UI', async ({
  page,
}) => {
  await openGame(page, [208.5 / 397]);
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.clock.runFor(500);
  await expect(page.getByRole('status')).toHaveText('Paused');
  await expect(page.locator('#score')).toHaveText('0');
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(page.getByRole('status')).toHaveText('Playing');
  await page.clock.runFor(200);
  await expect(page.locator('#score')).toHaveText('10');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('#score')).toHaveText('0');

  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => true,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.getByRole('status')).toHaveText('Paused');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', {
      configurable: true,
      get: () => false,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(500);
  await expect(page.getByRole('status')).toHaveText('Paused');
  await expect(page.locator('#score')).toHaveText('0');
});

test('best-score record survives restart, a lower round, and reload', async ({
  page,
}) => {
  await openGame(page, [initialFood, nextCellFood, 0, initialFood, 0]);
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.clock.runFor(200);
  await expect(page.locator('#score')).toHaveText('10');
  await page.clock.runFor(190);
  await expect(page.locator('#score')).toHaveText('20');
  await expect(page.locator('#best-score')).toHaveText('20');

  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#best-score')).toHaveText('20');
  await page.clock.runFor(200);
  await expect(page.locator('#score')).toHaveText('10');
  await expect(page.locator('#best-score')).toHaveText('20');
  await page.reload();
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('#best-score')).toHaveText('20');
});

test('gameplay continues when localStorage access throws', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript((sample: number) => {
    Math.random = () => sample;
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('Storage unavailable');
      },
    });
  }, initialFood);
  await page.goto('./');
  await expect(page.locator('#best-score')).toHaveText('0');
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.clock.runFor(200);
  await expect(page.locator('#score')).toHaveText('10');
  await expect(page.locator('#best-score')).toHaveText('10');
  await expect(page.getByRole('status')).toHaveText('Playing');
});

test('mobile swipe steers without breaking responsive layout', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  try {
    await openGame(page, [downFood, 0]);
    const board = page.locator('canvas');
    const bounds = await board.boundingBox();
    expect(bounds).not.toBeNull();
    expect(Math.abs(bounds!.width - bounds!.height)).toBeLessThan(1);
    await expect(
      page.getByRole('button', { name: 'Start', exact: true }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Start', exact: true }).click();

    const session = await context.newCDPSession(page);
    const x = bounds!.x + bounds!.width / 2;
    const y = bounds!.y + bounds!.height / 2;
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: y + 24 }],
    });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await page.clock.runFor(200);
    await expect(page.locator('#score')).toHaveText('10');
    await expect(page.locator('#best-score')).toHaveText('10');
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375);
  } finally {
    await context.close();
  }
});

test('large best score fits at mobile and desktop viewport widths', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('snake.bestScore.v1', '9007199254740991'),
  );
  await page.goto('./');
  for (const width of [320, 375, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    const bestScore = page.locator('#best-score');
    await expect(bestScore).toHaveText('9007199254740991');
    await expect(bestScore).toBeVisible();
    const layout = await page.evaluate(() => {
      const score = document.querySelector('#score')!.getBoundingClientRect();
      const best = document.querySelector('#best-score')!;
      const bestBounds = best.getBoundingClientRect();
      const textRange = document.createRange();
      textRange.selectNodeContents(best);
      const text = textRange.getBoundingClientRect();
      const scoreContainer =
        best.parentElement!.parentElement!.getBoundingClientRect();
      const board = document.querySelector('canvas')!.getBoundingClientRect();
      const controls = document
        .querySelector('.controls')!
        .getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        overlap: !(
          bestBounds.left >= score.right ||
          bestBounds.right <= score.left ||
          bestBounds.top >= score.bottom ||
          bestBounds.bottom <= score.top
        ),
        textFits:
          text.left >= bestBounds.left && text.right <= bestBounds.right,
        textUnclipped:
          text.left >= scoreContainer.left &&
          text.right <= scoreContainer.right,
        square: Math.abs(board.width - board.height) < 1,
        controlsFit: controls.left >= 0 && controls.right <= window.innerWidth,
      };
    });
    expect(layout).toEqual({
      overflow: false,
      overlap: false,
      textFits: true,
      textUnclipped: true,
      square: true,
      controlsFit: true,
    });
    await expect(
      page.getByRole('button', { name: 'Start', exact: true }),
    ).toBeEnabled();
    await expect(page.locator('.controls')).toBeVisible();
    await expect(page.locator('.controls button')).toHaveCount(4);
    for (const button of await page.locator('.controls button').all()) {
      await expect(button).toBeVisible();
    }
  }
});
