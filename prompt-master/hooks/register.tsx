import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Status } from '../types'

const status = atom({ plugin: 'prompt-master', key: 'status' } as const, { kind: 'idle' } as Status, {
  shape: 'status-1',
})

const SYSTEM = `You are Prompt Master, an expert prompt engineer. The user gives you a rough draft of a prompt they are about to send to an AI coding/chat assistant. Rewrite it into a clearer, more effective prompt.

Rules:
- Keep the user's intent, scope, facts, names, file paths, code and constraints exactly. Never invent requirements, files or details.
- Make the goal explicit up front, then add useful structure: context, the specific task, constraints, and what a good result looks like (output format / acceptance criteria) where the draft implies them.
- Fix spelling and grammar, remove ambiguity and filler. Prefer concise, direct, imperative wording.
- Scale to the draft: a one-line ask becomes a few tight sentences, not an essay. Use short bullet lists only when they help.
- Write it in the user's voice (first person), addressed to the assistant.
- Output ONLY the rewritten prompt. No preamble, no quotes, no explanation, no markdown code fence around it.`

async function rewrite($: EngineInterface, draft: string): Promise<string | { error: string }> {
  const r = await $.model.complete({
    model: 'sonnet',
    system: SYSTEM,
    prompt: `Rough draft prompt to rewrite:\n<draft>\n${draft}\n</draft>`,
    maxTokens: 2048,
    effort: 'low',
  })
  if (!r.isAnswered) {
    return { error: r.reason === 'api-error' ? `API error ${r.status}` : r.reason }
  }
  return r.text.trim().replace(/^<draft>\s*|\s*<\/draft>$/g, '')
}

/** Rewrites `draft` and puts the result in the prompt box for review. */
async function master($: EngineInterface, draft: string): Promise<string> {
  const text = draft.trim()
  if (!text) {
    $.ui.toast('Prompt Master: type a rough prompt first')
    return 'Type a rough prompt first, then run Prompt Master.'
  }
  await update($, status, (): Status => ({ kind: 'working' }))
  $.ui.status('✨ Prompt Master rewriting…')
  const out = await rewrite($, text)
  $.ui.status(undefined)
  if (typeof out !== 'string') {
    await update($, status, (): Status => ({ kind: 'error', message: out.error }))
    $.ui.toast(`Prompt Master failed: ${out.error}`)
    return `Prompt Master failed: ${out.error}`
  }
  await $.prompt.fill({ text: out, mode: 'replace' })
  await update($, status, (): Status => ({ kind: 'done', original: text }))
  $.ui.toast('✨ Prompt rewritten — review it, then press Enter to send')
  return 'Rewritten prompt is in your prompt box — review and press Enter to send.'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-master',
      description: 'Rewrite a rough prompt into a better one (uses the args, or your current draft)',
    })
    return next(e)
  })

  // `/prompt-master <rough prompt>` — works on every surface, including mobile/web.
  on('command.run', { command: 'prompt-master' }, async ($, e) => {
    return { text: await master($, e.args) }
  })

  // The one-click button, in the band right above the prompt box.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)
    const s = await read($, status)

    const run = async () => {
      if ((await read($, status)).kind === 'working') return
      const box = await $.prompt.read()
      await master($, box.text)
    }
    const undo = async () => {
      if (s.kind !== 'done') return
      await $.prompt.fill({ text: s.original, mode: 'replace' })
      await update($, status, (): Status => ({ kind: 'idle' }))
    }

    return (
      <Box flexDirection="row" gap={1}>
        <Button key="master" label={s.kind === 'working' ? '✨ Rewriting…' : '✨ Prompt Master'} onPress={run} />
        {s.kind === 'done' && <Button key="undo" label="↩ Undo" onPress={undo} />}
        {s.kind === 'error' && <Text color="red">Failed: {s.message}</Text>}
        {s.kind === 'idle' && <Text dimColor>rewrite your draft before sending</Text>}
      </Box>
    )
  })

  // Once the person sends (or clears) the draft, drop the Undo.
  on('prompt.submit', async ($, e, next) => {
    try {
      const s = await read($, status)
      if (s.kind === 'done' || s.kind === 'error') await update($, status, (): Status => ({ kind: 'idle' }))
    } catch {
      // never block a send over the button's own state
    }
    return next(e)
  })
}
