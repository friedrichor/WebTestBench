import type { Model } from './benchmark.ts'

export const palette = {
  'Browser interaction': '#4f78e8',
  'Browser navigation': '#24a8bd',
  'Browser inspection': '#229570',
  'Browser execution': '#7654d9',
  'File operations': '#e39938',
  Shell: '#425171',
  Planning: '#ce628c',
  Other: '#949cb3',
}
export type Category = keyof typeof palette
const groups: Record<Exclude<Category, 'Other'>, string[]> = {
  'Browser interaction': [
    'click',
    'type',
    'press_key',
    'hover',
    'fill_form',
    'select_option',
    'handle_dialog',
    'file_upload',
    'drag',
    'drop',
    'mouse_move',
    'mouse_move_xy',
    'scroll_to',
  ],
  'Browser navigation': [
    'navigate',
    'navigate_back',
    'tabs',
    'close',
    'resize',
    'emulate_media',
    'wait_for',
  ],
  'Browser inspection': [
    'snapshot',
    'find',
    'read',
    'take_screenshot',
    'console_messages',
    'network_request',
    'network_requests',
  ],
  'Browser execution': ['evaluate', 'run_code', 'run_code_unsafe'],
  'File operations': ['Read', 'Write', 'Edit', 'Glob', 'Grep', 'apply_patch', 'view_image'],
  Shell: ['Bash', 'exec_command', 'write_stdin'],
  Planning: [
    'TaskCreate',
    'TaskUpdate',
    'TaskGet',
    'TaskList',
    'TaskStop',
    'TaskOutput',
    'update_plan',
  ],
}
const categories = new Map<string, Category>()
for (const category of Object.keys(groups) as (keyof typeof groups)[]) {
  const prefix = category.startsWith('Browser') ? 'browser_' : ''
  for (const name of groups[category]) categories.set(prefix + name, category)
}

export function groupTools(usage: Model['toolUsage']) {
  const categoryMeans = new Map<Category, number>()
  const tools = usage.tools
    .map(({ name, callsPerTask: calls }) => {
      const category = categories.get(name) ?? 'Other'
      categoryMeans.set(category, (categoryMeans.get(category) ?? 0) + calls)
      return { name, calls, category }
    })
    .sort((a, b) => b.calls - a.calls)
  const callsPerTask = tools.reduce((sum, t) => sum + t.calls, 0)
  const slices = Array.from(categoryMeans, ([category, calls]) => ({ category, calls })).sort(
    (a, b) => b.calls - a.calls,
  )
  return { tools, callsPerTask, slices }
}
