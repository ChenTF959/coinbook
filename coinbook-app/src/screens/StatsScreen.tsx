import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import dayjs from 'dayjs';
import { useStatsStore } from '../stores/statsStore';
import MonthPicker from '../components/MonthPicker';
import AmountText from '../components/AmountText';
import CategoryIcon from '../components/CategoryIcon';

const PIE_COLORS = [
  '#1677FF', '#52C41A', '#FA8C16', '#F5222D', '#722ED1',
  '#13C2C2', '#EB2F96', '#FAAD14', '#2F54EB', '#A0D911',
];

const StatsScreen: React.FC = () => {
  const { overview, categoryStats, fetchOverview, fetchCategoryStats } = useStatsStore();
  const [currentMonth, setCurrentMonth] = useState(dayjs().format('YYYY-MM'));

  useEffect(() => {
    const { start, end } = getMonthDateRange(currentMonth);
    fetchOverview({ startDate: start, endDate: end });
    fetchCategoryStats({ startDate: start, endDate: end, type: 1 });
  }, [currentMonth]);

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

  const displayMonth = dayjs(currentMonth).format('YYYY年M月');

  const totalExpense = categoryStats.reduce((sum, item) => sum + item.amount, 0);

  // 简易饼图段
  const renderPieSegments = () => {
    if (categoryStats.length === 0) {
      return (
        <View style={styles.pieEmpty}>
          <Text style={styles.pieEmptyText}>暂无支出数据</Text>
        </View>
      );
    }

    let cumulativePercent = 0;
    const segments = categoryStats.map((item, index) => {
      const startPercent = cumulativePercent;
      cumulativePercent += item.percent;
      const endPercent = cumulativePercent;
      const color = PIE_COLORS[index % PIE_COLORS.length];

      const startAngle = (startPercent / 100) * 360;
      const endAngle = (endPercent / 100) * 360;

      return (
        <View
          key={index}
          style={[
            styles.pieSegment,
            {
              backgroundColor: color,
              transform: [{ rotate: `${startAngle}deg` }],
            },
          ]}
        />
      );
    });

    return (
      <View style={styles.pieContainer}>
        <View style={styles.pieChart}>
          {segments}
          <View style={styles.pieCenter}>
            <Text style={styles.pieCenterLabel}>总支出</Text>
            <Text style={styles.pieCenterAmount}>
              ¥{totalExpense.toFixed(0)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // 图例
  const renderLegend = () => {
    return (
      <View style={styles.legendContainer}>
        {categoryStats.map((item, index) => (
          <View key={index} style={styles.legendItem}>
            <View
              style={[
                styles.legendDot,
                { backgroundColor: PIE_COLORS[index % PIE_COLORS.length] },
              ]}
            />
            <Text style={styles.legendName}>{item.categoryName}</Text>
            <Text style={styles.legendPercent}>{item.percent.toFixed(1)}%</Text>
          </View>
        ))}
      </View>
    );
  };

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

      {/* 预算进度条 */}
      {overview && overview.budgetTotal > 0 && (
        <View style={styles.budgetCard}>
          <View style={styles.budgetHeader}>
            <Text style={styles.budgetTitle}>预算</Text>
            <Text style={styles.budgetAmount}>
              ¥{overview.budgetUsed.toFixed(0)} / ¥{overview.budgetTotal.toFixed(0)}
            </Text>
          </View>
          <View style={styles.budgetBar}>
            <View
              style={[
                styles.budgetFill,
                {
                  width: `${Math.min(overview.budgetPercent, 100)}%`,
                  backgroundColor:
                    overview.budgetPercent > 80 ? '#F5222D' : '#1677FF',
                },
              ]}
            />
          </View>
          <Text style={styles.budgetPercent}>
            已使用 {overview.budgetPercent.toFixed(1)}%
          </Text>
        </View>
      )}

      {/* 支出分类饼图 */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>支出分类</Text>
        {renderPieSegments()}
        {renderLegend()}
      </View>

      {/* 分类列表 */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>分类明细</Text>
        {categoryStats.length === 0 ? (
          <Text style={styles.emptyText}>暂无数据</Text>
        ) : (
          categoryStats.map((item, index) => (
            <View key={index} style={styles.categoryRow}>
              <CategoryIcon name={item.categoryName} size={36} />
              <View style={styles.categoryInfo}>
                <Text style={styles.categoryName}>{item.categoryName}</Text>
                <View style={styles.categoryBar}>
                  <View
                    style={[
                      styles.categoryBarFill,
                      {
                        width: `${item.percent}%`,
                        backgroundColor: PIE_COLORS[index % PIE_COLORS.length],
                      },
                    ]}
                  />
                </View>
              </View>
              <View style={styles.categoryAmount}>
                <AmountText amount={item.amount} type={1} size="small" />
                <Text style={styles.categoryCount}>{item.count}笔</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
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
  budgetCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  budgetTitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  budgetAmount: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  budgetBar: {
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  budgetFill: {
    height: '100%',
    borderRadius: 4,
  },
  budgetPercent: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
  },
  pieContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  pieChart: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#F0F0F0',
    overflow: 'hidden',
    position: 'relative',
  },
  pieSegment: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 90,
  },
  pieCenter: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFFFFF',
    marginLeft: -50,
    marginTop: -50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieCenterLabel: {
    fontSize: 12,
    color: '#999',
  },
  pieCenterAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  pieEmpty: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieEmptyText: {
    fontSize: 14,
    color: '#999',
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    marginBottom: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  legendName: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  legendPercent: {
    fontSize: 12,
    color: '#999',
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 12,
  },
  categoryName: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
  },
  categoryBar: {
    height: 4,
    backgroundColor: '#F0F0F0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  categoryBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  categoryAmount: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  categoryCount: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  bottomSpacer: {
    height: 24,
  },
});

export default StatsScreen;