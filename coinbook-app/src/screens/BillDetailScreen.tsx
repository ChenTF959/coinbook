import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { useBillStore } from '../stores/billStore';
import { Bill } from '../types';
import AmountText from '../components/AmountText';
import LoadingOverlay from '../components/LoadingOverlay';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatDate } from '../utils/format';
import { BILL_SOURCES, BILL_STATUS } from '../utils/constants';

const BillDetailScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { billId } = route?.params || {};
  const { currentBill, fetchBillById, deleteBill, loading } = useBillStore();
  const [deleteVisible, setDeleteVisible] = useState(false);

  useEffect(() => {
    if (billId) {
      fetchBillById(billId);
    }
  }, [billId]);

  useEffect(() => {
    if (currentBill) {
      navigation.setOptions({
        headerRight: () => (
          <TouchableOpacity
            onPress={() => Alert.alert('提示', '编辑功能开发中')}
            style={{ marginRight: 16 }}>
            <Text style={{ fontSize: 15, color: '#1677FF', fontWeight: '600' }}>
              编辑
            </Text>
          </TouchableOpacity>
        ),
      });
    }
  }, [currentBill, navigation]);

  const handleDelete = async () => {
    try {
      await deleteBill(billId);
      setDeleteVisible(false);
      navigation.goBack();
    } catch {
      Alert.alert('错误', '删除失败');
    }
  };

  const getSourceLabel = (source: number) => {
    switch (source) {
      case BILL_SOURCES.ALIPAY:
        return '支付宝';
      case BILL_SOURCES.WECHAT:
        return '微信';
      case BILL_SOURCES.MANUAL:
        return '手动录入';
      default:
        return '未知';
    }
  };

  const getSourceColor = (source: number) => {
    switch (source) {
      case BILL_SOURCES.ALIPAY:
        return '#1677FF';
      case BILL_SOURCES.WECHAT:
        return '#07C160';
      default:
        return '#999';
    }
  };

  const getStatusLabel = (status: number) => {
    switch (status) {
      case BILL_STATUS.PENDING:
        return '待确认';
      case BILL_STATUS.CONFIRMED:
        return '已确认';
      case BILL_STATUS.ABNORMAL:
        return '异常';
      default:
        return '';
    }
  };

  const getStatusColor = (status: number) => {
    switch (status) {
      case BILL_STATUS.PENDING:
        return '#FAAD14';
      case BILL_STATUS.CONFIRMED:
        return '#52C41A';
      case BILL_STATUS.ABNORMAL:
        return '#F5222D';
      default:
        return '#999';
    }
  };

  if (!currentBill && !loading) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>账单不存在</Text>
      </View>
    );
  }

  const bill: Bill | null = currentBill;

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} />
      {bill && (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}>
          {/* 金额卡片 */}
          <View style={styles.amountCard}>
            <Text style={styles.amountLabel}>
              {bill.transType === 1 ? '支出' : '收入'}
            </Text>
            <AmountText
              amount={bill.amount}
              type={bill.transType}
              size="large"
              bold
            />
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(bill.status) + '1A' },
                ]}>
                <Text style={[styles.statusText, { color: getStatusColor(bill.status) }]}>
                  {getStatusLabel(bill.status)}
                </Text>
              </View>
            </View>
          </View>

          {/* 详情 */}
          <View style={styles.detailSection}>
            <DetailRow label="交易时间" value={formatDate(bill.transTime)} />
            <DetailRow label="商户" value={bill.merchant || '未填写'} />
            <DetailRow label="备注" value={bill.remark || '无'} />
            <DetailRow
              label="来源"
              value={getSourceLabel(bill.source)}
              valueColor={getSourceColor(bill.source)}
            />
            <DetailRow label="平台" value={bill.platform || '无'} />
            <DetailRow
              label="分类"
              value={bill.categoryId || '未分类'}
              isLast
            />
          </View>

          {/* 外部订单号 */}
          {bill.extOrderNo ? (
            <View style={styles.detailSection}>
              <DetailRow label="外部订单号" value={bill.extOrderNo} isLast />
            </View>
          ) : null}

          {/* 删除按钮 */}
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => setDeleteVisible(true)}
            activeOpacity={0.7}>
            <Text style={styles.deleteBtnText}>删除账单</Text>
          </TouchableOpacity>

          <View style={styles.bottomSpacer} />
        </ScrollView>
      )}

      <ConfirmDialog
        visible={deleteVisible}
        title="删除账单"
        message="确定要删除此账单吗？此操作不可撤销。"
        confirmText="删除"
        confirmColor="#F5222D"
        onConfirm={handleDelete}
        onCancel={() => setDeleteVisible(false)}
      />
    </View>
  );
};

const DetailRow: React.FC<{
  label: string;
  value: string;
  valueColor?: string;
  isLast?: boolean;
}> = ({ label, value, valueColor, isLast }) => (
  <View style={[detailStyles.row, !isLast && detailStyles.rowBorder]}>
    <Text style={detailStyles.label}>{label}</Text>
    <Text style={[detailStyles.value, valueColor ? { color: valueColor } : null]}>
      {value}
    </Text>
  </View>
);

const detailStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },
  label: {
    fontSize: 14,
    color: '#999',
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    maxWidth: '60%',
    textAlign: 'right',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F6FA',
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
  },
  amountCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  statusRow: {
    marginTop: 12,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  detailSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  deleteBtn: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 32,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFE0E0',
  },
  deleteBtnText: {
    fontSize: 16,
    color: '#F5222D',
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 32,
  },
});

export default BillDetailScreen;