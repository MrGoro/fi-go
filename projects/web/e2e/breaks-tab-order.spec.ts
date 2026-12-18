import { test, expect } from '@playwright/test';
import { resetEmulatorState } from './helpers/emulator';
import { signIn } from './helpers/auth';

// A fixed point well in the past so we get a deterministic 8h workday.
const WORKDAY_NOW = new Date('2020-06-15T16:00:00');

test.beforeEach(async ({ request }) => {
  await resetEmulatorState(request);
});

// Regression: while the manual break form is invalid, its submit button must
// remain in the tab order. Otherwise the end-time `<input type="time">` is the
// last tab stop in the focus-trapped drawer and Radix FocusScope wraps Tab on
// the element instead of letting it advance to the native "minutes" segment.
test('Pausen-Drawer: Tab im Ende-Feld bleibt im Feld (Stunden → Minuten)', async ({
  page,
  request,
}) => {
  await signIn(page, request);
  await page.clock.setFixedTime(WORKDAY_NOW);

  await page.locator('input[type="time"]').fill('08:00');
  await page.getByRole('button', { name: /Startzeit eintragen/i }).click();
  await expect(page.getByText('Start', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Pausen' }).filter({ visible: true }).click();
  await page.getByRole('button', { name: 'Pause manuell erfassen' }).click();

  const addForm = page.locator('section', { hasText: 'Neue Pause erfassen' });
  await expect(addForm).toBeVisible();
  const endInput = addForm.locator('input[type="time"]').nth(1);
  const submit = addForm.getByRole('button', { name: /Pause hinzufügen/i });

  // Empty/invalid form: the button stays focusable (soft-disabled), not natively disabled.
  await expect(submit).toHaveAttribute('aria-disabled', 'true');
  await expect(submit).not.toHaveAttribute('disabled');

  // Tab from the end input must stay inside it (hour → minute) instead of
  // wrapping to the "Begonnen um" field at the top of the drawer.
  await endInput.focus();
  await page.keyboard.press('Tab');
  await expect(endInput).toBeFocused();

  // Clicking the soft-disabled submit must not add a break.
  await submit.evaluate((el) => (el as HTMLButtonElement).click());
  await expect(page.getByText('Noch keine Pausen erfasst.')).toBeVisible();
  await expect(addForm).toBeVisible();
});
