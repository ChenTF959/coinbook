import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import dayjs from 'dayjs';
import { useAuthStore } from '../stores/authStore';
import { useBillStore } from '../stores/billStore';
import { useStatsStore } from '../stores/statsStore';
import { useSyncStore } from '../stores/syncStore';
import MonthPicker from '../components/MonthPicker';
import AmountText from '../components/AmountText';
import { formatRelativeTime } from '../utils/format';
import { TRANSACTION_TYPES, BILL_SOURCES } from '../utils/constants';

const EXPENSE_CATEGORIES = [
  { id: '1', name: '餐饮', icon: 'food' },
  { id: '2', name: '交通', icon: 'transport' },
  { id: '3', name: '购物', icon: 'shopping' },
  { id: '4', name: '娱乐', icon: 'entertainment' },
  { id: '5', name: '居住', icon: 'housing' },
  { id: '6', name: '通讯', icon: 'communication' },
  { id: '7', name: '医疗', icon: 'medical' },
  { id: '8', name: '教育', icon: 'education' },
  { id: '9', name: '其他', icon: 'other' },
];

const INCOME_CATEGORIES = [
  { id: '10', name: '工资', icon: 'salary' },
  { id: '11', name: '理财', icon: 'investment' },
  { id: '12', name: '红包', icon: 'redpacket' },
  { id: '13', name: '转账', icon: 'transfer' },
  { id: '14', name: '其他', icon: 'other' },
];

type TimeRange = 'week' | 'month' | 'quarter' | 'custom';

const HomeScreen: React.FC = () => {
  const { isLoggedIn, user } = useAuthStore();
  const { createBill } = useBillStore();
  const { overview, fetchOverview } = useStatsStore();
  const { executeSync, syncTasks, fetchSyncHistory } = useSyncStore();

  const [currentMonth, setCurrentMonth] = useState(dayjs().format('YYYY-MM'));
  const [activeTab, setActiveTab] = useState<'manual' | 'sync'>('manual');

  // 手动记账表单
  const [amount, setAmount] = useState('');
  const [transType, setTransType] = useState<1 | 2>(1);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [billDate, setBillDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [merchant, setMerchant] = useState('');
  const [remark, setRemark] = useState('');
  const [saving, setSaving] = useState(false);

  // 同步 Tab
  const [timeRange, setTimeRange] = useState<TimeRange>('month');

  useEffect(() => {
    if (isLoggedIn) {
      const { start, end } = getMonthDateRange(currentMonth);
      fetchOverview({ startDate: start, endDate: end });
      fetchSyncHistory();
    }
  }, [isLoggedIn, currentMonth]);

  const getMonthDateRange = (month: string) => {
    const d = dayjs(month);
    return {
      start: d.startOf('month').format('YYYY-MM-DD'),
      end: d.endOf('month').format('YYYY-MM-DD'),
    };
  };

  const handlePrevMonth = () => {
    setCurrentMonth(dayjs(currentMonth).subtract(1, 'month').format('YYYY-MM'));
  };

  const handleNextMonth = () => {
    const next = dayjs(currentMonth).add(1, 'month');
    if (next.isAfter(dayjs())) return;
    setCurrentMonth(next.format('YYYY-MM'));
  };

  const handleSaveBill = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('提示', '请输入金额');
      return;
    }
    if (!selectedCategory) {
      Alert.alert('提示', '请选择分类');
      return;
    }
    setSaving(true);
    try {
      await createBill({
        amount: parseFloat(amount),
        transType,
        categoryId: selectedCategory,
        transTime: billDate,
        merchant,
        remark,
        source: BILL_SOURCES.MANUAL,
      });
      setAmount('');
      setMerchant('');
      setRemark('');
      setSelectedCategory('');
      Alert.alert('成功', '账单已保存');
      const { start, end } = getMonthDateRange(currentMonth);
      fetchOverview({ startDate: start, endDate: end });
    } catch {
      Alert.alert('错误', '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleSync = async (platform: string) => {
    try {
      await executeSync(platform);
      Alert.alert('成功', `已开始${platform}账单同步`);
      fetchSyncHistory();
    } catch {
      Alert.alert('错误', '同步失败');
    }
  };

  const categories = transType === 1 ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const displayMonth = dayjs(currentMonth).format('YYYY年M月');

  if (!isLoggedIn) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.authContainer}>
        <View style={styles.authCard}>
          <Text style={styles.authTitle}>欢迎使用 CoinBook</Text>
          <Text style={styles.authSubtitle}>智能记账，轻松管理你的财务</Text>
          <TouchableOpacity style={styles.authBtn}>
            <Text style={styles.authBtnText}>登录 / 注册</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* 月份选择器 */}
      <MonthPicker
        currentMonth={displayMonth}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
      />

      {/* 概览卡片 */}
      <View style={styles.overviewCard}>
        <Text style={styles.overviewTitle}>本月概览</Text>
        <View style={styles.overviewRow}>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>收入</Text>
            <AmountText amount={overview?.income || 0} type={2} size="large" bold />
          </View>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>支出</Text>
            <AmountText amount={overview?.expense || 0} type={1} size="large" bold />
          </View>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>结余</Text>
            <Text style={styles.balanceText}>
              ¥{(overview?.balance || 0).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* 两栏滑动 Tab */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'manual' && styles.tabActive]}
          onPress={() => setActiveTab('manual')}>
          <Text style={[styles.tabText, activeTab === 'manual' && styles.tabTextActive]}>
            手动记账
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sync' && styles.tabActive]}
          onPress={() => setActiveTab('sync')}>
          <Text style={[styles.tabText, activeTab === 'sync' && styles.tabTextActive]}>
            账单同步
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.tabUnderline}>
        <View
          style={[
            styles.tabUnderlineBar,
            activeTab === 'manual' ? styles.tabUnderlineLeft : styles.tabUnderlineRight,
          ]}
        />
      </View>

      {/* 手动记账 Tab */}
      {activeTab === 'manual' && (
        <View style={styles.formSection}>
          <View style={styles.formRow}>
            <Text style={styles.formLabel}>金额</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor="#CCC"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[styles.typeBtn, transType === 1 && styles.typeBtnActive]}
                onPress={() => setTransType(1)}>
                <Text style={[styles.typeBtnText, transType === 1 && styles.typeBtnTextActive]}>
                  支出
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, transType === 2 && styles.typeBtnIncomeActive]}
                onPress={() => setTransType(2)}>
                <Text style={[styles.typeBtnText, transType === 2 && styles.typeBtnTextIncome]}>
                  收入
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.formLabel}>分类</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryItem,
                  selectedCategory === cat.id && styles.categoryItemActive,
                ]}
                onPress={() => setSelectedCategory(cat.id)}>
                <Text
                  style={[
                    styles.categoryItemText,
                    selectedCategory === cat.id && styles.categoryItemTextActive,
                  ]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.formRow}>
            <Text style={styles.formLabel}>日期</Text>
            <TextInput
              style={styles.formInput}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#CCC"
              value={billDate}
              onChangeText={setBillDate}
            />
            <Text style={styles.formLabel}>商户</Text>
            <TextInput
              style={styles.formInput}
              placeholder="选填"
              placeholderTextColor="#CCC"
              value={merchant}
              onChangeText={setMerchant}
            />
          </View>

          <Text style={styles.formLabel}>备注</Text>
          <TextInput
            style={styles.remarkInput}
            placeholder="添加备注..."
            placeholderTextColor="#CCC"
            value={remark}
            onChangeText={setRemark}
          />

          <TouchableOpacity
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
            onPress={handleSaveBill}
            disabled={saving}>
            <Text style={styles.saveBtnText}>{saving ? '保存中...' : '保存'}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 账单同步 Tab */}
      {activeTab === 'sync' && (
        <View style={styles.formSection}>
          <View style={styles.timeRangeRow}>
            {(['week', 'month', 'quarter', 'custom'] as TimeRange[]).map((range) => (
              <TouchableOpacity
                key={range}
                style={[styles.timeRangeBtn, timeRange === range && styles.timeRangeBtnActive]}
                onPress={() => setTimeRange(range)}>
                <Text
                  style={[
                    styles.timeRangeBtnText,
                    timeRange === range && styles.timeRangeBtnTextActive,
                  ]}>
                  {range === 'week'
                    ? '本周'
                    : range === 'month'
                    ? '本月'
                    : range === 'quarter'
                    ? '本季'
                    : '自定义'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 支付宝同步卡片 */}
          <View style={styles.syncCard}>
            <View style={styles.syncCardHeader}>
              <View style={[styles.platformBadge, { backgroundColor: '#1677FF' }]}>
                <Text style={styles.platformBadgeText}>支付宝</Text>
              </View>
              <Text style={styles.syncTime}>
                {syncTasks.length > 0
                  ? `上次同步: ${formatRelativeTime(syncTasks[0].createdAt)}`
                  : '尚未同步'}
              </Text>
            </View>
            <TouchableOpacity style={styles.syncBtn} onPress={() => handleSync('alipay')}>
              <Text style={styles.syncBtnText}>立即同步</Text>
            </TouchableOpacity>
          </View>

          {/* 微信同步卡片 */}
          <View style={styles.syncCard}>
            <View style={styles.syncCardHeader}>
              <View style={[styles.platformBadge, { backgroundColor: '#07C160' }]}>
                <Text style={styles.platformBadgeText}>微信</Text>
              </View>
              <Text style={styles.syncTime}>
                {syncTasks.length > 1
                  ? `上次同步: ${formatRelativeTime(syncTasks[1].createdAt)}`
                  : '尚未同步'}
              </Text>
            </View>
            <TouchableOpacity style={[styles.syncBtn, styles.wechatSyncBtn]} onPress={() => handleSync('wechat')}>
              <Text style={styles.syncBtnText}>立即同步</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  authContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  authCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  authTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1677FF',
    marginBottom: 8,
  },
  authSubtitle: {
    fontSize: 14,
    color: '#999',
    marginBottom: 24,
  },
  authBtn: {
    backgroundColor: '#1677FF',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 48,
  },
  authBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  overviewTitle: {
    fontSize: 14,
    color: '#999',
    marginBottom: 16,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overviewItem: {
    alignItems: 'center',
    flex: 1,
  },
  overviewLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 6,
  },
  balanceText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1677FF',
    fontVariant: ['tabular-nums'],
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 4,
    marginBottom: 0,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#1677FF',
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabUnderline: {
    marginHorizontal: 16,
    height: 2,
    backgroundColor: '#E8E8E8',
    marginBottom: 12,
  },
  tabUnderlineBar: {
    width: '50%',
    height: 2,
    backgroundColor: '#1677FF',
  },
  tabUnderlineLeft: {
    alignSelf: 'flex-start',
  },
  tabUnderlineRight: {
    alignSelf: 'flex-end',
  },
  formSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  formLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
    marginBottom: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    paddingVertical: 4,
  },
  typeSelector: {
    flexDirection: 'row',
    marginLeft: 12,
  },
  typeBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    marginLeft: 8,
  },
  typeBtnActive: {
    backgroundColor: '#F5222D',
    borderColor: '#F5222D',
  },
  typeBtnIncomeActive: {
    backgroundColor: '#52C41A',
    borderColor: '#52C41A',
  },
  typeBtnText: {
    fontSize: 13,
    color: '#999',
  },
  typeBtnTextActive: {
    color: '#FFFFFF',
  },
  typeBtnTextIncome: {
    color: '#FFFFFF',
  },
  categoryScroll: {
    marginBottom: 16,
  },
  categoryItem: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 10,
  },
  categoryItemActive: {
    backgroundColor: '#1677FF',
  },
  categoryItemText: {
    fontSize: 13,
    color: '#666',
  },
  categoryItemTextActive: {
    color: '#FFFFFF',
  },
  formInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    paddingVertical: 4,
    marginLeft: 8,
  },
  remarkInput: {
    fontSize: 14,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    paddingVertical: 4,
    marginBottom: 20,
  },
  saveBtn: {
    backgroundColor: '#1677FF',
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  timeRangeRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timeRangeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    marginHorizontal: 4,
  },
  timeRangeBtnActive: {
    backgroundColor: '#1677FF',
  },
  timeRangeBtnText: {
    fontSize: 13,
    color: '#666',
  },
  timeRangeBtnTextActive: {
    color: '#FFFFFF',
  },
  syncCard: {
    backgroundColor: '#F8F9FC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  syncCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  platformBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  platformBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  syncTime: {
    fontSize: 12,
    color: '#999',
  },
  syncBtn: {
    backgroundColor: '#1677FF',
    borderRadius: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },
  wechatSyncBtn: {
    backgroundColor: '#07C160',
  },
  syncBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default HomeScreen;