import type { AppSettings, PaymentNumberItem, WalletAccountProvider } from '../types';

export const MAX_PAYMENT_NUMBERS_PER_PROVIDER = 5;

export const PAYMENT_NUMBER_PROVIDERS: WalletAccountProvider[] = [
  'bkash',
  'bkash_agent',
  'nagad',
  'upay',
];

const ROTATION_STORAGE_PREFIX = 'fp_pay_rot_v1_';

interface RotationState {
  queue: string[];
  lastId: string | null;
}

function shuffleIds(ids: string[]): string[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function readRotationState(provider: WalletAccountProvider): RotationState {
  try {
    const raw = window.localStorage.getItem(`${ROTATION_STORAGE_PREFIX}${provider}`);
    if (!raw) return { queue: [], lastId: null };
    const parsed = JSON.parse(raw) as Partial<RotationState>;
    return {
      queue: Array.isArray(parsed.queue)
        ? parsed.queue.filter((x): x is string => typeof x === 'string')
        : [],
      lastId: typeof parsed.lastId === 'string' ? parsed.lastId : null,
    };
  } catch {
    return { queue: [], lastId: null };
  }
}

function writeRotationState(provider: WalletAccountProvider, state: RotationState): void {
  try {
    window.localStorage.setItem(`${ROTATION_STORAGE_PREFIX}${provider}`, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Returns up to MAX_PAYMENT_NUMBERS_PER_PROVIDER active receiving numbers for the given provider.
 * For `bkash_agent`, falls back to active `bkash` numbers if no dedicated Agent numbers are set yet,
 * then falls back to legacy single numbers from `settings`.
 */
export function getActivePoolForProvider(
  provider: WalletAccountProvider,
  paymentNumbers: PaymentNumberItem[],
  settings: AppSettings
): PaymentNumberItem[] {
  const direct = paymentNumbers
    .filter((n) => n.method === provider && n.active && n.number.trim())
    .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
    .slice(0, MAX_PAYMENT_NUMBERS_PER_PROVIDER);

  if (direct.length > 0) return direct;

  if (provider === 'bkash_agent') {
    const bkashPool = paymentNumbers
      .filter((n) => n.method === 'bkash' && n.active && n.number.trim())
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99))
      .slice(0, MAX_PAYMENT_NUMBERS_PER_PROVIDER);
    if (bkashPool.length > 0) return bkashPool;
  }

  const fallbackNum =
    provider === 'bkash' || provider === 'bkash_agent'
      ? settings.merchantBkash
      : provider === 'nagad'
        ? settings.merchantNagad
        : settings.merchantUpay;

  if (fallbackNum?.trim()) {
    return [
      {
        id: `default_${provider}`,
        method: provider,
        number: fallbackNum.trim(),
        label: provider === 'bkash_agent' ? 'Official Agent' : 'Official',
        instructions: settings.depositInstructions,
        active: true,
        sortOrder: 1,
      },
    ];
  }

  return [];
}

/**
 * Picks a single receiving number from the pool using a fair shuffle-bag rotation persisted in localStorage.
 * Every number in the pool is shown once in random order before any repeats, and back-to-back repeats
 * across cycle boundaries are avoided whenever 2+ numbers are active.
 */
export function pickRotatedPaymentNumber(
  provider: WalletAccountProvider,
  pool: PaymentNumberItem[]
): PaymentNumberItem | null {
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];

  const poolMap = new Map(pool.map((item) => [item.id, item]));
  const poolIds = pool.map((item) => item.id);
  const state = readRotationState(provider);

  // Keep only IDs that are still active in the pool
  let queue = state.queue.filter((id) => poolMap.has(id));

  if (queue.length === 0) {
    queue = shuffleIds(poolIds);
    // Avoid immediate back-to-back repeat across cycle boundary
    if (state.lastId && queue.length > 1 && queue[0] === state.lastId) {
      const swapIdx = 1 + Math.floor(Math.random() * (queue.length - 1));
      [queue[0], queue[swapIdx]] = [queue[swapIdx], queue[0]];
    }
  }

  const pickedId = queue.shift() as string;
  writeRotationState(provider, { queue, lastId: pickedId });

  return poolMap.get(pickedId) ?? pool[Math.floor(Math.random() * pool.length)];
}
