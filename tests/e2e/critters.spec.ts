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

test('chaque animal vit sans qu’on le touche, joue ses deux gestes, et tout s’arrête en quittant la carte', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openMapWithChild(page);
  // À l'écran, la carte vit ; loin de l'écran, rien ne tourne.
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).target?.closest('.critter')).length)).toBeGreaterThan(0);
  const far = () => page.evaluate(() => [...new Set(document.getAnimations().map((a) => (a.effect as KeyframeEffect).target?.closest('.critter')).filter((c) => c !== null && c !== undefined))]
    .filter((c) => { const y = c.getBoundingClientRect().top; return y < -900 || y > innerHeight + 900; }).length);
  await expect.poll(far).toBe(0);
  for (const luck of [0.1, 0.9]) {
    const played = await page.evaluate((value) => {
      const random = Math.random;
      Math.random = () => value;
      document.querySelectorAll<HTMLElement>('.critter__hit').forEach((el) => el.click());
      Math.random = random;
      // Un animal caché (derrière un arbre, sous l'eau, hors de l'écran) ne répond pas.
      return [...document.querySelectorAll<HTMLElement>('.critter')].filter((el) => el.querySelector<HTMLElement>('.critter__life')!.style.visibility !== 'hidden').map((el) => el.dataset.act);
    }, luck);
    expect(played.length).toBeGreaterThan(60);
    expect(new Set(played)).toEqual(new Set([luck < 0.5 ? '0' : '1']));
    await expect(page.locator('.critter[data-act]')).toHaveCount(0, { timeout: 25_000 });
  }
  // La carte défile d'un bout à l'autre pendant que tout vit : aucune erreur, aucun animal oublié hors de sa place.
  await page.evaluate(async () => {
    const scroller = document.querySelector('.map-scroll')!;
    for (let y = scroller.scrollHeight; y > 0; y -= 700) { scroller.scrollTop = y; await new Promise((r) => setTimeout(r, 120)); }
    scroller.scrollTop = scroller.scrollHeight;
    await new Promise((r) => setTimeout(r, 400));
  });
  const lost = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.critter')]
    .filter((c) => c.getBoundingClientRect().top < -1200)
    .filter((c) => { const s = c.querySelector<HTMLElement>('.critter__life')!.style; return s.visibility === 'hidden' || !['', 'translate(0px, 0px)'].includes(s.transform); })
    .map((c) => `${c.dataset.critter} ${c.querySelector<HTMLElement>('.critter__life')!.style.cssText}`));
  expect(lost).toEqual([]);
  expect(errors).toEqual([]);
});

test('on peut toucher chaque animal, et les niveaux restent prioritaires', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // animaux immobiles, chacun à sa place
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
