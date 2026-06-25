// ==================== 基础模型 ====================

export interface User {
  id: string;
  phone: string;
  nickname: string;
  avatarUrl: string;
  email: string;
  status: number;
  createdAt: string;
}

export interface Bill {
  id: string;
  userId: string;
  accountId: string;
  categoryId: string;
  amount: number;
  /** 1: 支出, 2: 收入 */
  transType: 1 | 2;
  transTime: string;
  merchant: string;
  remark: string;
  /** 1: 手动, 2: 支付宝, 3: 微信 */
  source: 1 | 2 | 3;
  platform: string;
  extOrderNo: string;
  /** 1: 待确认, 2: 已确认, 3: 异常 */
  status: 1 | 2 | 3;
  syncTaskId: string;
  createdAt: string;
}

export interface Category {
  id: string;
  userId: string;
  parentId: string;
  name: string;
  icon: string;
  transType: number;
  sortOrder: number;
  isSystem: boolean;
}

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: string;
  balance: number;
  icon: string;
  isDefault: boolean;
}

export interface SyncTask {
  id: string;
  platform: string;
  status: string;
  totalFetched: number;
  importedCount: number;
  duplicateCount: number;
  abnormalCount: number;
  progressPercent: number;
  createdAt: string;
}

export interface SyncSetting {
  syncFrequency: number;
  syncDay: number;
  syncTime: string;
  syncTransfer: boolean;
  syncRefund: boolean;
  syncRedpacket: boolean;
  syncInvestment: boolean;
  autoConfirm: boolean;
}

export interface ClassifyRule {
  id: string;
  ruleName: string;
  matchType: string;
  matchKeywords: string;
  amountMin: number;
  amountMax: number;
  targetCategoryId: string;
  priority: number;
  isEnabled: boolean;
}

export interface StatsOverview {
  income: number;
  expense: number;
  balance: number;
  budgetTotal: number;
  budgetUsed: number;
  budgetPercent: number;
}

export interface CategoryStats {
  categoryName: string;
  icon: string;
  amount: number;
  count: number;
  percent: number;
}

// ==================== API 通用响应 ====================

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
  requestId: string;
}

export interface PageResult<T> {
  list: T[];
  page: number;
  size: number;
  total: number;
  totalPages: number;
}

export interface BillQueryParams {
  page: number;
  size: number;
  type?: number;
  categoryId?: string;
  startDate?: string;
  endDate?: string;
  keyword?: string;
  status?: number;
  sortBy?: string;
  sortOrder?: string;
}