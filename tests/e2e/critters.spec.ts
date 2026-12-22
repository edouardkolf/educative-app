// Les surprises de la carte : toucher un animal ou un objet joue un geste, puis tout revient en place.
import { test, expect, type Page } from '@playwright/test';
import { enterMap } from './nav';

const PARENT_PIN = '1234';

async function openMapWithChild(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByText('Commencer : espace parent').click();
  for (let round = 0; round < 2; round += 1) {
    for (const digit of PARENT_PIN) await page.getByTestId(`pin-key-${digit}`).click();
    if (round === 0) await expect(page.getByText('Confirme le code')).toBeVisible();
  }
  await page.getByTestId('add-child').click();
  await page.locator('input[name=name]').fill('Lou');
  await page.getByTestId('save-child').click();
  await page.getByTestId('back-to-game').click();
  await enterMap(page, 'Lou');
  await expect(page.locator('.critter').first()).toBeAttached();
}

test('chaque animal joue ses deux gestes et revient en place', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openMapWithChild(page);
  const pieces = () => page.locator('.critters *').count();
  const atRest = await pieces();
  for (const luck of [0.1, 0.9]) {
    const played = await page.evaluate((value) => {
      Math.random = () => value;
      document.querySelectorAll<HTMLElement>('.critter__hit').forEach((el) => el.click());
      return [...document.querySelectorAll<HTMLElement>('.critter')].map((el) => el.dataset.act);
    }, luck);
    expect(new Set(played)).toEqual(new Set([luck < 0.5 ? '0' : '1']));
    await expect(page.locator('.critter[data-act]')).toHaveCount(0, { timeout: 25_000 });
    expect(await pieces()).toBe(atRest);
  }
  expect(errors).toEqual([]);
});

test('on peut toucher chaque animal, et les niveaux restent prioritaires', async ({ page }) => {
  await openMapWithChild(page);
  const { hidden, covered } = await page.evaluate(() => {
    const hidden: string[] = [];
    document.querySelectorAll<HTMLElement>('.critter__hit').forEach((el) => {
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      let free = 0;
      for (let i = 1; i < 8; i += 1) for (let j = 1; j < 8; j += 1) if (document.elementFromPoint(r.left + (r.width * i) / 8, r.top + (r.height * j) / 8) === el) free += 1;
      if (free < 12) hidden.push(`${el.parentElement?.dataset.critter} (${free}/49)`);
    });
    const covered: string[] = [];
    document.querySelectorAll<HTMLElement>('.map-node').forEach((el, i) => {
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      if (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.critter')) covered.push(String(i));
    });
    return { hidden, covered };
  });
  expect(hidden).toEqual([]);
  expect(covered).toEqual([]);
});
