export const API_BASE_URL = __DEV__
  ? 'http://10.0.2.2:8080/api/v1'
  : 'https://api.coinbook.com/api/v1';

export const TRANSACTION_TYPES = {
  EXPENSE: 1,
  INCOME: 2,
} as const;

export const BILL_STATUS = {
  PENDING: 1,
  CONFIRMED: 2,
  ABNORMAL: 3,
} as const;

export const BILL_SOURCES = {
  MANUAL: 1,
  ALIPAY: 2,
  WECHAT: 3,
} as const;

export const SYNC_FREQUENCY = {
  MANUAL: 1,
  DAILY: 2,
  WEEKLY: 3,
} as const;

export const CATEGORY_ICONS: Record<string, string> = {
  food: 'restaurant',
  transport: 'car',
  shopping: 'cart',
  entertainment: 'game-controller',
  housing: 'home',
  communication: 'call',
  medical: 'medkit',
  education: 'book',
  travel: 'airplane',
  investment: 'trending-up',
  salary: 'cash',
  transfer: 'swap-horizontal',
  redpacket: 'gift',
  other: 'ellipsis-horizontal',
};

export const PLATFORM_COLORS = {
  ALIPAY: '#1677FF',
  WECHAT: '#07C160',
} as const;