import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'prompt-master',
  component: 'AbovePrompt',
  props: { hasSurvey: false },
} as const

test('the button rewrites the draft into the prompt box, and Undo restores it', async ($, on) => {
  let box = 'fix login bug pls its broken on safari'
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('prompt.fill', (_, e) => {
    box = e.text
    return { isFilled: true, text: box, cursor: box.length }
  })
  on('model.complete', () => ({
    value: { isAnswered: true, text: 'Fix the login bug that occurs in Safari.', usage: {} },
  }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' } as never)
  await ui.press({ key: 'master' })
  expect(box).toBe('Fix the login bug that occurs in Safari.')

  await ui.press({ key: 'undo' })
  expect(box).toBe('fix login bug pls its broken on safari')
  await ui.unmount()
})
