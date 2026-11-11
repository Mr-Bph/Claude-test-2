export type Status =
  | { kind: 'idle' }
  | { kind: 'working' }
  | { kind: 'done'; original: string }
  | { kind: 'error'; message: string }

declare module 'claude-code' {
  interface PluginState {
    'prompt-master': { status: Shaped<Status> }
  }
}
