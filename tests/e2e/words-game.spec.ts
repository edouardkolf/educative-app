// Jeu libre « Mots invariables » (hub CE1) : le choix multiple de la carte sur les 40 mots des séries 1 à 8,
// un mot par manche, tiré au hasard ; un mot raté revient plus souvent (src/games/words/weights.ts).
import { test, expect, type Locator, type Page } from '@playwright/test';
import { backToProfiles, chooseProfile } from './nav';

const PARENT_PIN = '1234';

let jsErrors: string[] = [];
let consoleErrors: string[] = [];

test.beforeEach(async ({ page }) => {
  jsErrors = [];
  consoleErrors = [];
  page.on('pageerror', (err) => jsErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
});

test.afterEach(() => {
  expect(jsErrors, `Erreur(s) JS :\n${jsErrors.join('\n')}`).toEqual([]);
  expect(consoleErrors, `console.error :\n${consoleErrors.join('\n')}`).toEqual([]);
});

async function enterPin(page: Page, pin: string): Promise<void> {
  for (const digit of pin) await page.getByTestId(`pin-key-${digit}`).click();
}

async function onboardCe1(page: Page, name: string): Promise<void> {
  await page.goto('/');
  await page.getByText('Commencer : espace parent').click();
  await enterPin(page, PARENT_PIN);
  await expect(page.getByText('Confirme le code')).toBeVisible();
  await enterPin(page, PARENT_PIN);
  await expect(page.getByRole('heading', { name: 'Espace parent' })).toBeVisible();
  await page.getByTestId('add-child').click();
  await page.locator('input[name=name]').fill(name);
  await page.locator('.pa-track-option', { hasText: 'CE1' }).click();
  await page.locator('select[name=sessionMinutes]').selectOption('');
  await page.locator('select[name=dailyMinutes]').selectOption('');
  await page.getByTestId('save-child').click();
  await expect(page.getByRole('heading', { name: 'Espace parent' })).toBeVisible();
  await page.getByTestId('back-to-game').click();
  await expect(page.getByText('Commencer : espace parent')).toHaveCount(0);
}

async function longPress(page: Page, locator: Locator, ms: number): Promise<void> {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Élément introuvable.');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

const round = (page: Page): Locator => page.locator('.play-round[data-answer]');

test('mots invariables : orthographe puis usage en alternance, une erreur compte côté parent', async ({
  page,
}) => {
  test.slow();
  await onboardCe1(page, 'Léa');
  await chooseProfile(page, 'Léa');

  await page.getByTestId('hub-tile-words').click();
  await expect(page).toHaveURL(/#\/words$/);
  await expect(page.getByTestId('puzzle')).toHaveAttribute('data-phase', 'choose');
  await page.getByTestId('puzzle-play').click();
  await expect(page.getByTestId('puzzle')).toHaveAttribute('data-phase', 'play');

  // Manche 1, orthographe : 4 propositions dont 3 fausses, avec la phrase.
  const answer = (await round(page).getAttribute('data-answer'))!;
  await expect(page.locator('.spl-view')).toHaveAttribute('data-mode', 'pick');
  const choices = page.locator('.puzzle-stage [data-choice]');
  await expect(choices).toHaveCount(4);
  await expect(page.locator('.spl-sentence')).toBeVisible();

  const wrong = page.locator(`.puzzle-stage [data-choice]:not([data-choice="${answer}"])`).first();
  await wrong.click();
  await expect(wrong).toBeDisabled();
  await page.locator(`.puzzle-stage [data-choice="${answer}"]`).click();
  await expect(page.getByTestId('puzzle-solved')).toHaveAttribute('data-count', '1');

  // Manche 2, usage : un autre mot, à retrouver parmi 4 mots bien écrits (phrase à trou ou définition).
  await expect(page.locator('.spl-view')).toHaveAttribute('data-mode', 'usage', { timeout: 5000 });
  await expect(round(page)).not.toHaveAttribute('data-answer', answer);
  await expect(choices).toHaveCount(4);
  await expect(page.locator('.spl-sentence, [data-testid="spl-definition"]')).toHaveCount(1);
  const second = (await round(page).getAttribute('data-answer'))!;
  await page.locator(`.puzzle-stage [data-choice="${second}"]`).click();
  await expect(page.getByTestId('puzzle-solved')).toHaveAttribute('data-count', '2');

  // Manche 3 : retour à l'orthographe.
  await expect(page.locator('.spl-view')).toHaveAttribute('data-mode', 'pick', { timeout: 5000 });

  await backToProfiles(page);
  await longPress(page, page.getByTestId('parent-access'), 2100);
  await enterPin(page, PARENT_PIN);
  await page.getByRole('button', { name: 'Statistiques' }).click();
  const section = page.getByTestId('game-stats-words');
  await expect(section.getByTestId('puzzle-stats')).toBeVisible();
  const fragile = section.getByTestId('words-stats').locator('tbody tr');
  await expect(fragile).toHaveCount(1);
  await expect(fragile.first().locator('th')).toHaveText(answer);
});
