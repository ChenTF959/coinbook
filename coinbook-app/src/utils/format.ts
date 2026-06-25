import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

/**
 * 格式化金额为 ¥1,234.56
 */
export function formatAmount(amount: number): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-¥${formatted}` : `¥${formatted}`;
}

/**
 * 格式化日期为 MM-DD HH:mm
 */
export function formatDate(dateStr: string): string {
  return dayjs(dateStr).format('MM-DD HH:mm');
}

/**
 * 格式化相对时间，如 "2小时前"、"昨天"
 */
export function formatRelativeTime(dateStr: string): string {
  const d = dayjs(dateStr);
  const now = dayjs();

  if (d.isSame(now, 'day')) {
    return d.fromNow();
  }
  if (d.isSame(now.subtract(1, 'day'), 'day')) {
    return '昨天 ' + d.format('HH:mm');
  }
  if (d.isSame(now, 'year')) {
    return d.format('MM-DD HH:mm');
  }
  return d.format('YYYY-MM-DD HH:mm');
}

/**
 * 获取指定月份的时间范围
 */
export function getMonthRange(month: string): { start: string; end: string } {
  const d = dayjs(month);
  return {
    start: d.startOf('month').format('YYYY-MM-DD'),
    end: d.endOf('month').format('YYYY-MM-DD'),
  };
}