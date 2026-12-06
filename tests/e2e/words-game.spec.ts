// Jeu « Mots invariables » (hub CE1) : accueil du jeu (mission du jour, semaine, tableau), mission de 10 questions
// (orthographe puis usage en alternance), médaille de bronze, tableau des mots et calendrier.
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

test('mots invariables : mission de 10 questions, bronze, tableau et calendrier à jour', async ({ page }) => {
  test.slow();
  await onboardCe1(page, 'Léa');
  await chooseProfile(page, 'Léa');

  await page.getByTestId('hub-tile-words').click();
  await expect(page).toHaveURL(/#\/words$/);
  const screen = page.getByTestId('words');
  await expect(screen).toHaveAttribute('data-phase', 'home');
  await expect(page.getByTestId('words-medal-bronze')).toHaveAttribute('data-earned', 'false');
  await expect(page.locator('[data-testid^="puzzle-preset-"]')).toHaveCount(0); // plus d'étoiles

  await page.getByTestId('words-start').click();
  await expect(screen).toHaveAttribute('data-phase', 'play');

  // Question 1, orthographe : 4 propositions dont 3 fausses ; une erreur puis la bonne.
  await expect(page.locator('.spl-view')).toHaveAttribute('data-mode', 'pick');
  const choices = page.locator('.puzzle-stage [data-choice]');
  await expect(choices).toHaveCount(4);
  const missed = (await round(page).getAttribute('data-answer'))!;
  const wrong = page.locator(`.puzzle-stage [data-choice]:not([data-choice="${missed}"])`).first();
  await wrong.click();
  await expect(wrong).toBeDisabled();
  await page.locator(`.puzzle-stage [data-choice="${missed}"]`).click();
  await expect(page.getByTestId('words-progress')).toHaveAttribute('data-count', '1');

  // Question 2, usage : un autre mot, parmi 4 mots bien écrits.
  await expect(page.locator('.spl-view')).toHaveAttribute('data-mode', 'usage', { timeout: 5000 });
  await expect(round(page)).not.toHaveAttribute('data-answer', missed);

  // Questions 2 à 10 justes du premier coup.
  for (let i = 2; i <= 10; i++) {
    const answer = (await round(page).getAttribute('data-answer'))!;
    await page.locator(`.puzzle-stage [data-choice="${answer}"]`).click();
    if (i < 10) {
      await expect(page.getByTestId('words-progress')).toHaveAttribute('data-count', String(i), { timeout: 5000 });
      await expect(page.locator('.spl-view')).toHaveAttribute('data-mode', i % 2 === 0 ? 'pick' : 'usage', { timeout: 5000 });
    }
  }

  // Fin de mission : médaille de bronze, le mot raté est à revoir, « encore 10 » pour l'argent.
  const end = page.getByTestId('words-end');
  await expect(end).toHaveAttribute('data-medal', 'bronze', { timeout: 6000 });
  await expect(end).toContainText('9 réponses justes du premier coup sur 10');
  await expect(page.getByTestId('words-end-review').getByText(missed, { exact: true })).toBeVisible();
  await expect(page.getByTestId('words-again')).toContainText("l'argent");
  await page.getByTestId('words-done').click();

  // Accueil du jeu : bronze gagné ; tableau : le mot raté est « j'apprends ».
  await expect(screen).toHaveAttribute('data-phase', 'home');
  await expect(page.getByTestId('words-medal-bronze')).toHaveAttribute('data-earned', 'true');
  await expect(page.getByTestId('words-medal-silver')).toHaveAttribute('data-earned', 'false');
  await expect(page.getByTestId('words-start')).toContainText('Encore 10');
  await page.getByTestId('words-open-board').click();
  await expect(screen).toHaveAttribute('data-phase', 'board');
  await expect(page.getByTestId('words-board').getByText(missed, { exact: true })).toHaveAttribute('data-state', 'learning');
  await expect(page.getByTestId('words-count-mastered')).toHaveAttribute('data-count', '0');
  await page.getByTestId('words-back').click();

  // Calendrier : aujourd'hui en bronze, 10 questions.
  await page.getByTestId('words-open-calendar').click();
  await expect(screen).toHaveAttribute('data-phase', 'calendar');
  await expect(page.getByTestId('words-calendar').locator('.words-dayrow').first()).toContainText('Bronze · 10 questions');
  await page.getByTestId('words-back').click();

  // Espace parent : la section du jeu est là (le mot raté peut déjà être redescendu s'il est revenu
  // plusieurs fois juste pendant la mission : tirage au hasard, on ne teste pas la liste exacte).
  await backToProfiles(page);
  await longPress(page, page.getByTestId('parent-access'), 2100);
  await enterPin(page, PARENT_PIN);
  await page.getByRole('button', { name: 'Statistiques' }).click();
  await expect(page.getByTestId('game-stats-words').getByTestId('words-stats')).toBeVisible();
});
