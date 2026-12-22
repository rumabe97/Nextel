import { expect, test } from '@playwright/test';

import { SWEPT_PATHS } from './support/site';

// A visitor who asked the system for less motion. Nothing may move, and nothing may stay
// hidden waiting for an animation that will never run.
test.use({ reducedMotion: 'reduce' });

for (const { path } of SWEPT_PATHS.filter(entry => entry.locale === 'es')) {
  test(`${path} honours prefers-reduced-motion`, async ({ page }) => {
    await page.goto(path);

    // Walk the page so every scroll-triggered entrance has had its chance to fire.
    await page.evaluate(async () => {
      for (let top = 0; top < document.documentElement.scrollHeight; top += window.innerHeight / 2) {
        window.scrollTo({ behavior: 'instant', top });
        await new Promise(resolve => requestAnimationFrame(() => resolve(null)));
      }
    });

    const moving = await page.evaluate(() =>
      document
        .getAnimations()
        .filter(animation => {
          const duration = Number(animation.effect?.getComputedTiming().duration ?? 0);

          return animation.playState === 'running' && (duration > 10 || duration === Number.POSITIVE_INFINITY);
        })
        .map(animation => {
          const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;

          return `${animation.constructor.name} on ${target instanceof Element ? target.className || target.tagName : '?'}`;
        })
    );
    expect(moving, 'animations still running').toEqual([]);

    const invisible = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-reveal], [data-reveal] > *'))
        .filter(element => Number(getComputedStyle(element).opacity) < 0.99)
        .map(element => element.className || element.tagName)
    );
    expect(invisible, 'content left transparent').toEqual([]);

    // The hero film is never fetched for this visitor; the still stands in.
    const playing = await page.evaluate(() =>
      Array.from(document.querySelectorAll('video')).filter(video => !video.paused || video.currentSrc !== '')
    );
    expect(playing).toHaveLength(0);
  });
}
