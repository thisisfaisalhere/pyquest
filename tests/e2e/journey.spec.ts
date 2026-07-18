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
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByText(/flight card says Mars/i)).toBeVisible()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByText(/systems understand Python/i)).toBeVisible()
})

test('supports keyboard selection of an assembly piece', async ({ page }) => {
  await page.getByRole('button', { name: 'Start the adventure' }).click()
  await expect(page.getByText(/navigation system is online/i)).toBeVisible()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByText(/flight card says Mars/i)).toBeVisible()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()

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

test('unlocks and completes Amplify the Signal from the mission map', async ({
  page,
}) => {
  await page.evaluate(() => {
    localStorage.setItem(
      'pyquest.progress.v2',
      JSON.stringify({
        version: 2,
        phase: 'complete',
        activeMissionId: 'restore-navigation',
        completedMissionIds: ['restore-navigation'],
        soundEnabled: false,
        missions: {
          'restore-navigation': {
            phase: 'complete',
            introStep: 2,
            beatIndex: 2,
            completedBeats: ['memory', 'signal', 'launch'],
            code: 'destination = "Mars"\\nprint(destination)\\nstatus = "ready"\\nprint(status)',
            placements: {},
            hintLevel: 0,
            failedAttempts: 0,
            completed: true,
          },
        },
      }),
    )
  })
  await page.reload()

  await page.getByRole('button', { name: 'Continue journey' }).click()
  await expect(
    page.getByRole('heading', { name: 'Amplify the Signal' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Investigate signal' }).click()

  await expect(
    page.getByText(/That signal is a Mars approach beacon/i),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  const openConsole = page.getByRole('button', {
    name: 'Open signal console',
  })
  await expect(openConsole).toBeEnabled({ timeout: 30_000 })
  await openConsole.click()

  await page
    .getByRole('button', { name: /number 30 without quotation marks/i })
    .click()
  await page.getByRole('button', { name: /number slot/i }).click()
  await page.getByRole('button', { name: 'Run code' }).click()
  await expect(page.getByText(/Frequency matched/i)).toBeVisible({
    timeout: 15_000,
  })
  await page.getByRole('button', { name: /Continue to Boost/i }).click()

  await page
    .getByRole('button', { name: /Insert addition operator plus/i })
    .click()
  await page.getByRole('button', { name: 'Run code' }).click()
  await expect(page.getByText(/Boost received/i)).toBeVisible()
  await page.getByRole('button', { name: /Continue to Decode/i }).click()

  const editor = page.getByRole('textbox', { name: 'Python code editor' })
  await editor.click()
  await page.keyboard.press(
    process.platform === 'darwin' ? 'Meta+A' : 'Control+A',
  )
  await page.keyboard.insertText(
    'signal_strength = 30\nprint(signal_strength)\n\nboost = 20\nsignal_strength = signal_strength + boost\nprint(signal_strength)\n\nfinal_boost = 25\nsignal_strength = signal_strength + final_boost\nprint(signal_strength)',
  )
  await page.getByRole('button', { name: 'Run code' }).click()
  await expect(page.getByText(/Channel clear/i)).toBeVisible()
  await page.getByRole('button', { name: /Clear the signal/i }).click()
  await expect(
    page.getByRole('heading', { name: /Signal amplified/i }),
  ).toBeVisible()
})
