import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSyncStore } from '../stores/syncStore';
import { useBillStore } from '../stores/billStore';
import { Bill } from '../types';
import AmountText from '../components/AmountText';
import EmptyState from '../components/EmptyState';
import LoadingOverlay from '../components/LoadingOverlay';
import { formatDate } from '../utils/format';
import { BILL_SOURCES, BILL_STATUS } from '../utils/constants';

const EXPENSE_CATEGORIES = [
  { id: '1', name: '餐饮' },
  { id: '2', name: '交通' },
  { id: '3', name: '购物' },
  { id: '4', name: '娱乐' },
  { id: '5', name: '居住' },
  { id: '6', name: '通讯' },
  { id: '7', name: '医疗' },
  { id: '8', name: '教育' },
  { id: '9', name: '其他' },
];

const SyncResultScreen: React.FC<{ route: any }> = ({ route }) => {
  const taskId = route?.params?.taskId || '';
  const { syncedBills, fetchSyncResult } = useSyncStore();
  const { updateBill, batchOperation } = useBillStore();

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [batchMode, setBatchMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editMerchant, setEditMerchant] = useState('');

  useEffect(() => {
    if (taskId) {
      fetchSyncResult(taskId);
    }
  }, [taskId]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    if (taskId) {
      await fetchSyncResult(taskId);
    }
    setRefreshing(false);
  }, [taskId]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleBatchConfirm = async () => {
    if (selectedIds.length === 0) {
      Alert.alert('提示', '请先选择账单');
      return;
    }
    setLoading(true);
    try {
      await batchOperation(selectedIds, 'confirm');
      setSelectedIds([]);
      setBatchMode(false);
      if (taskId) fetchSyncResult(taskId);
    } catch {
      Alert.alert('错误', '操作失败');
    } finally {
      setLoading(false);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) {
      Alert.alert('提示', '请先选择账单');
      return;
    }
    Alert.alert('确认删除', `确定要删除${selectedIds.length}条账单吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          setLoading(true);
          try {
            await batchOperation(selectedIds, 'delete');
            setSelectedIds([]);
            setBatchMode(false);
            if (taskId) fetchSyncResult(taskId);
          } catch {
            Alert.alert('错误', '删除失败');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const openEditModal = (bill: Bill) => {
    setEditingBill(bill);
    setEditAmount(Math.abs(bill.amount).toString());
    setEditCategory(bill.categoryId || '');
    setEditMerchant(bill.merchant || '');
  };

  const handleSaveEdit = async () => {
    if (!editingBill) return;
    setLoading(true);
    try {
      await updateBill(editingBill.id, {
        amount: parseFloat(editAmount) || 0,
        categoryId: editCategory,
        merchant: editMerchant,
      });
      setEditingBill(null);
      if (taskId) fetchSyncResult(taskId);
    } catch {
      Alert.alert('错误', '保存失败');
    } finally {
      setLoading(false);
    }
  };

  const getSourceLabel = (source: number) => {
    switch (source) {
      case BILL_SOURCES.ALIPAY:
        return '支付宝';
      case BILL_SOURCES.WECHAT:
        return '微信';
      case BILL_SOURCES.MANUAL:
        return '手动';
      default:
        return '未知';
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

  const renderItem = ({ item }: { item: Bill }) => (
    <TouchableOpacity
      style={styles.billItem}
      onPress={() => (batchMode ? toggleSelect(item.id) : openEditModal(item))}
      activeOpacity={0.7}>
      {batchMode && (
        <TouchableOpacity
          style={styles.checkbox}
          onPress={() => toggleSelect(item.id)}>
          <View
            style={[
              styles.checkboxInner,
              selectedIds.includes(item.id) && styles.checkboxChecked,
            ]}>
            {selectedIds.includes(item.id) && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </View>
        </TouchableOpacity>
      )}
      <View style={styles.billInfo}>
        <View style={styles.billRow}>
          <Text style={styles.billDate}>{formatDate(item.transTime)}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) + '1A' },
            ]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>
        <View style={styles.billRow}>
          <Text style={styles.billMerchant} numberOfLines={1}>
            {item.merchant || '未备注'}
          </Text>
          <AmountText amount={item.amount} type={item.transType} size="small" bold />
        </View>
        <View style={styles.billRow}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>
              {item.categoryId || '未分类'}
            </Text>
          </View>
          <Text style={styles.billSource}>{getSourceLabel(item.source)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} />

      {/* 头部 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>同步结果 ({syncedBills.length}条)</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => {
              setBatchMode(!batchMode);
              setSelectedIds([]);
            }}>
            <Text style={styles.headerBtnText}>
              {batchMode ? '取消' : '批量'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Text style={styles.headerBtnText}>筛选</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 账单列表 */}
      {syncedBills.length === 0 ? (
        <EmptyState icon="📋" message="暂无同步账单" />
      ) : (
        <FlatList
          data={syncedBills}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          refreshing={refreshing}
          onRefresh={onRefresh}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* 批量操作底部栏 */}
      {batchMode && selectedIds.length > 0 && (
        <View style={styles.batchBar}>
          <Text style={styles.batchCount}>已选 {selectedIds.length} 条</Text>
          <View style={styles.batchActions}>
            <TouchableOpacity style={styles.batchBtn} onPress={handleBatchConfirm}>
              <Text style={styles.batchBtnText}>批量确认</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.batchBtn}
              onPress={() => Alert.alert('提示', '批量分类功能开发中')}>
              <Text style={styles.batchBtnText}>批量分类</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.batchBtn, styles.batchDeleteBtn]}
              onPress={handleBatchDelete}>
              <Text style={[styles.batchBtnText, styles.batchDeleteText]}>批量删除</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* 编辑 Modal */}
      <Modal visible={editingBill !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>编辑账单</Text>

            <Text style={styles.formLabel}>金额</Text>
            <TextInput
              style={styles.formInput}
              value={editAmount}
              onChangeText={setEditAmount}
              keyboardType="decimal-pad"
              placeholderTextColor="#CCC"
            />

            <Text style={styles.formLabel}>分类</Text>
            <View style={styles.categoryRow}>
              {EXPENSE_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryOption,
                    editCategory === cat.id && styles.categoryOptionActive,
                  ]}
                  onPress={() => setEditCategory(cat.id)}>
                  <Text
                    style={[
                      styles.categoryOptionText,
                      editCategory === cat.id && styles.categoryOptionTextActive,
                    ]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.formLabel}>商户</Text>
            <TextInput
              style={styles.formInput}
              value={editMerchant}
              onChangeText={setEditMerchant}
              placeholderTextColor="#CCC"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setEditingBill(null)}>
                <Text style={styles.modalCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleSaveEdit}>
                <Text style={styles.modalConfirmText}>保存</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E8E8E8',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  headerActions: {
    flexDirection: 'row',
  },
  headerBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginLeft: 8,
  },
  headerBtnText: {
    fontSize: 13,
    color: '#666',
  },
  listContent: {
    paddingVertical: 8,
  },
  billItem: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  checkbox: {
    marginRight: 12,
  },
  checkboxInner: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#D9D9D9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#1677FF',
    borderColor: '#1677FF',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  billInfo: {
    flex: 1,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  billDate: {
    fontSize: 13,
    color: '#999',
  },
  statusBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  billMerchant: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
    flex: 1,
    marginRight: 12,
  },
  categoryTag: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
  },
  categoryTagText: {
    fontSize: 11,
    color: '#999',
  },
  billSource: {
    fontSize: 11,
    color: '#999',
  },
  batchBar: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E8E8E8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  batchCount: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  batchActions: {
    flexDirection: 'row',
  },
  batchBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#1677FF',
    marginLeft: 8,
  },
  batchBtnText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  batchDeleteBtn: {
    backgroundColor: '#FFF1F0',
  },
  batchDeleteText: {
    color: '#F5222D',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 36,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    textAlign: 'center',
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    marginTop: 12,
  },
  formInput: {
    fontSize: 15,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    paddingVertical: 8,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryOption: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    marginBottom: 8,
  },
  categoryOptionActive: {
    backgroundColor: '#1677FF',
  },
  categoryOptionText: {
    fontSize: 13,
    color: '#666',
  },
  categoryOptionTextActive: {
    color: '#FFFFFF',
  },
  modalButtons: {
    flexDirection: 'row',
    marginTop: 28,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
    marginRight: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600',
  },
  modalConfirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: '#1677FF',
    marginLeft: 12,
    alignItems: 'center',
  },
  modalConfirmText: {
    fontSize: 15,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default SyncResultScreen;