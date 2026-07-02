// Unified localStorage data store for itineraries, expenses, and packing lists.
// Trips are still managed via API (they work correctly).

const STORE_PREFIX = 'travelplanner_'

function get<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORE_PREFIX + key)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return fallback
}

function set(key: string, value: any) {
  localStorage.setItem(STORE_PREFIX + key, JSON.stringify(value))
}

function notify() {
  window.dispatchEvent(new CustomEvent('travelplanner:data-changed'))
}

// --- Itineraries ---

export function getItinerary(tripId: string): any[] {
  return get(`itinerary_${tripId}`, [])
}

export function saveItinerary(tripId: string, days: any[]) {
  set(`itinerary_${tripId}`, days)
  notify()
}

// --- Expenses ---

export interface Expense {
  id: string
  tripId: string
  category: string
  amount: number
  description: string
  date: string
  createdAt: string
}

export function getExpenses(tripId: string): Expense[] {
  const all: Expense[] = get('expenses', [])
  return all.filter(e => e.tripId === tripId)
}

export function addExpense(tripId: string, data: { category: string; amount: number; description: string; date: string }): Expense {
  const all: Expense[] = get('expenses', [])
  const expense: Expense = {
    id: crypto.randomUUID(),
    tripId,
    category: data.category,
    amount: data.amount,
    description: data.description,
    date: data.date,
    createdAt: new Date().toISOString(),
  }
  all.push(expense)
  set('expenses', all)
  notify()
  return expense
}

export function deleteExpense(expenseId: string) {
  const all: Expense[] = get('expenses', [])
  set('expenses', all.filter(e => e.id !== expenseId))
  notify()
}

export function getExpenseSummary(tripId: string) {
  const expenses = getExpenses(tripId)
  const byCategory: Record<string, number> = {}
  let totalSpent = 0
  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount
    totalSpent += e.amount
  }
  return {
    total_spent: totalSpent,
    total_budget: 0,
    remaining: 0,
    category_breakdown: byCategory,
  }
}

// --- Packing ---

export function getPackingItems(tripId: string): any[] {
  return get(`packing_items_${tripId}`, [])
}

export function savePackingItems(tripId: string, items: any[]) {
  set(`packing_items_${tripId}`, items)
  notify()
}

export function getPackingSelections(tripId: string): string[] {
  return get(`packing_selections_${tripId}`, [])
}

export function savePackingSelections(tripId: string, selected: string[]) {
  set(`packing_selections_${tripId}`, selected)
}

export function listenToUpdates(callback: (detail: { entity?: string; tripId?: string }) => void) {
  const handler = (e: Event) => callback((e as CustomEvent).detail ?? {})
  window.addEventListener('travelplanner:data-changed', handler)
  return () => window.removeEventListener('travelplanner:data-changed', handler)
}
