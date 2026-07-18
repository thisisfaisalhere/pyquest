import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
})

test('opens with the Nova adventure instead of a dashboard', async ({
  page,
}) => {
  await expect(
    page.getByRole('heading', {
      name: /Learn Python by helping Nova find her way to Mars/i,
    }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Start the adventure' }),
  ).toBeVisible()
  await expect(page.getByText('Build with real Python')).toBeVisible()
})

test('moves through the cinematic briefing', async ({ page }) => {
  await page.getByRole('button', { name: 'Start the adventure' }).click()
  await expect(page.getByText(/navigation system is online/i)).toBeVisible()
  await page.getByRole('button', { name: /Continue/i }).click()
  await expect(page.getByText(/flight card says Mars/i)).toBeVisible()
  await page.getByRole('button', { name: /Continue/i }).click()
  await expect(page.getByText(/systems understand Python/i)).toBeVisible()
})

test('supports keyboard selection of an assembly piece', async ({ page }) => {
  await page.getByRole('button', { name: 'Start the adventure' }).click()
  await page.getByRole('button', { name: /Continue/i }).click()
  await page.getByRole('button', { name: /Continue/i }).click()

  const openConsole = page.getByRole('button', {
    name: /Open navigation console/i,
  })
  await expect(openConsole).toBeEnabled({ timeout: 30_000 })
  await openConsole.click()

  const destination = page.getByRole('button', {
    name: /variable name destination/i,
  })
  await destination.focus()
  await destination.press('Enter')
  await page.getByRole('button', { name: /name slot/i }).click()
  await expect(page.getByLabel('Generated Python code')).toContainText(
    'destination',
  )
})
