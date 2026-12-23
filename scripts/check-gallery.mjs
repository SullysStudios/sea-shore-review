// Run against a static preview. Changing the hero must not change the
// lightbox's index, even with multiple inputs during a photo transition.
import { chromium, expect } from '@playwright/test';

const url = process.argv[2] || 'http://127.0.0.1:4321/';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  // The fixed-height tour must leave enough space for the header and controls
  // even when a small phone is turned sideways.
  for (const [width, height] of [[320, 568], [568, 320]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    const steps = page.locator('.walk-steps button');
    await expect(steps).toHaveCount(4);
    // The room behind the door must stay hidden until the door opens.
    const coversRoom = await page.locator('.walk-street').evaluate(street => {
      const image = street.getBoundingClientRect();
      const room = street.parentElement.querySelector('.threshold').getBoundingClientRect();
      return image.left <= room.left + 1 && image.right >= room.right - 1 &&
        image.top <= room.top + 1 && image.bottom >= room.bottom - 1;
    });
    expect(coversRoom, 'Street coverage at ' + width + '×' + height).toBe(true);
    for (const step of await steps.all()) {
      await step.click();
      await expect(step).toHaveAttribute('aria-current', 'step');
      const fits = await page.evaluate(() => {
        const bounds = selector => document.querySelector(selector).getBoundingClientRect();
        const copy = bounds('.walk-scene:not([inert]) .walk-copy');
        return copy.top >= bounds('.site-header').bottom &&
          copy.bottom <= Math.min(bounds('.walk-note').top, bounds('.walk-rail').top) &&
          bounds('.walk-next').right <= innerWidth;
      });
      expect(fits, (await step.innerText()) + ' at ' + width + '×' + height).toBe(true);
    }
    await page.close();
  }

  for (const [width, reducedMotion] of [[390, 'no-preference'], [1280, 'no-preference'], [1280, 'reduce']]) {
    const page = await browser.newPage({ viewport: { width, height: 820 }, reducedMotion });
    await page.goto(width === 1280 && reducedMotion === 'reduce' ? new URL('/tour/', url).href : url);
    const unit = await page.locator('.walk').evaluate(el => parseFloat(el.style.getPropertyValue('--run')) / 4);
    const leaf = page.locator('.door-leaf');
    const coverage = () => leaf.evaluate(el => el.getBoundingClientRect().width / el.parentElement.getBoundingClientRect().width);
    if (reducedMotion === 'no-preference') {
      await page.mouse.wheel(0, Math.round(unit * 1.52));
      await expect.poll(coverage).toBeLessThan(.02);
      await page.mouse.wheel(0, -Math.round(unit * 1.52));
      await expect.poll(coverage).toBeGreaterThan(.99);
      await page.keyboard.press('Home');
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    }
    await page.getByRole('button', { name: /Step 3: *Rooms/ }).click();
    await expect(page.locator('[data-scene="rooms"]')).not.toHaveAttribute('inert');
    const controls = page.locator('.room-picker');
    await expect(controls.locator('[aria-pressed=true]')).toHaveAccessibleName(/lounge/i);
    await controls.getByRole('button', { name: 'Kitchen' }).click();
    await expect(controls.locator('[aria-pressed=true]')).toHaveAccessibleName(/kitchen/i);
    await page.getByRole('link', { name: 'See real photos' }).click();
    await expect(page.locator('#homes-h')).toBeInViewport();
    await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('#homes-h').getBoundingClientRect().top -
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)))).toBeLessThan(2);

    const kitchen = page.locator('.gallery__item[data-selected] .enlarge');
    await expect(kitchen).toBeInViewport();
    await kitchen.click();
    const viewer = page.getByRole('dialog');
    const caption = viewer.locator('figcaption');
    await expect(caption).toHaveText('Kitchen · 2 of 5');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await expect(caption).toHaveText('Skylight bedroom · 1 of 5');
    await expect(viewer.locator('.face')).toHaveCount(1);
    await viewer.getByRole('button', { name: 'Next' }).click();
    await expect(caption).toHaveText('Kitchen · 2 of 5');
    await page.keyboard.press('Escape');
    await expect(viewer).toBeHidden();
    await expect(kitchen).toBeFocused();
    await page.close();
  }
} finally {
  await browser.close();
}
