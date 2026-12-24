import { ChoreFrequencyType } from '@/interfaces/api/chores/ChoreFrequencyType'

/**
 * Returns a human-readable label for a chore frequency enum value.
 *
 * | Enum value              | Returns      |
 * |-------------------------|--------------|
 * | `ChoreFrequencyType.Daily`     | `"Daily"`     |
 * | `ChoreFrequencyType.Weekly`    | `"Weekly"`    |
 * | `ChoreFrequencyType.Biweekly`  | `"Biweekly"`  |
 * | `ChoreFrequencyType.Monthly`   | `"Monthly"`   |
 */
export function getFrequencyLabel(freq: ChoreFrequencyType): string {
  switch (freq) {
    case ChoreFrequencyType.Daily:
      return 'Daily'
    case ChoreFrequencyType.Weekly:
      return 'Weekly'
    case ChoreFrequencyType.Biweekly:
      return 'Biweekly'
    case ChoreFrequencyType.Monthly:
      return 'Monthly'
    case ChoreFrequencyType.SixMonthly:
      return '6 Monthly'
    case ChoreFrequencyType.Custom:
      return 'Custom'
    default:
      return 'Unknown'
  }
}

/**
 * Returns a hex colour code for a chore frequency, with separate light/dark
 * variants to work across colour schemes. The badge shows it as text on a
 * faint tint of itself, so each is dark (or light) enough for that text to meet
 * WCAG AA contrast (4.5:1).
 *
 * | Frequency  | Light      | Dark       |
 * |------------|------------|------------|
 * | Daily      | `#235fe2`  | `#4a9eff`  |
 * | Weekly     | `#2d66c4`  | `#60a5fa`  |
 * | Biweekly   | `#7c3aed`  | `#a78bfa`  |
 * | Monthly    | `#c22169`  | `#f472b6`  |
 * | 6 Monthly  | `#b54207`  | `#fb923c`  |
 * | Custom     | `#477506`  | `#a3e635`  |
 */
export function getFrequencyColour(freq: ChoreFrequencyType, isDark: boolean): string {
  switch (freq) {
    case ChoreFrequencyType.Daily:
      return isDark ? '#4a9eff' : '#235fe2'
    case ChoreFrequencyType.Weekly:
      return isDark ? '#60a5fa' : '#2d66c4'
    case ChoreFrequencyType.Biweekly:
      return isDark ? '#a78bfa' : '#7c3aed'
    case ChoreFrequencyType.Monthly:
      return isDark ? '#f472b6' : '#c22169'
    case ChoreFrequencyType.SixMonthly:
      return isDark ? '#fb923c' : '#b54207'
    case ChoreFrequencyType.Custom:
      return isDark ? '#a3e635' : '#477506'
    default:
      return isDark ? '#9ca3af' : '#636a77'
  }
}

/**
 * Chore frequency options used by frequency-picker UI
 * (AddChoreModal, EditChoreModal, etc.).  Each entry has a human-readable
 * `label` and the corresponding enum `value`.
 */
export const FREQUENCIES = [
  { label: 'Daily', value: ChoreFrequencyType.Daily },
  { label: 'Weekly', value: ChoreFrequencyType.Weekly },
  { label: 'Biweekly', value: ChoreFrequencyType.Biweekly },
  { label: 'Monthly', value: ChoreFrequencyType.Monthly },
  { label: '6 Monthly', value: ChoreFrequencyType.SixMonthly },
  { label: 'Custom', value: ChoreFrequencyType.Custom },
] as const
