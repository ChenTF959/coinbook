import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  StyleSheet,
  Alert,
  Switch,
} from 'react-native';
import { accountApi } from '../services/api';
import { Account } from '../types';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingOverlay from '../components/LoadingOverlay';
import EmptyState from '../components/EmptyState';

const ACCOUNT_TYPES = [
  { label: '现金', value: 'cash' },
  { label: '银行卡', value: 'bank' },
  { label: '支付宝', value: 'alipay' },
  { label: '微信', value: 'wechat' },
  { label: '其他', value: 'other' },
];

const AccountScreen: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);

  // 表单
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('cash');
  const [formBalance, setFormBalance] = useState('');
  const [formIsDefault, setFormIsDefault] = useState(false);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await accountApi.getAccounts();
      setAccounts(res.data.data || []);
    } catch {
      // 忽略
    } finally {
      setLoading(false);
    }
  }, []);

  // 使用 useEffect 在组件挂载时加载
  React.useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const openAddModal = () => {
    setEditingAccount(null);
    setFormName('');
    setFormType('cash');
    setFormBalance('');
    setFormIsDefault(false);
    setModalVisible(true);
  };

  const openEditModal = (account: Account) => {
    setEditingAccount(account);
    setFormName(account.name);
    setFormType(account.type);
    setFormBalance(account.balance.toString());
    setFormIsDefault(account.isDefault);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      Alert.alert('提示', '请输入账户名称');
      return;
    }
    setLoading(true);
    try {
      const data = {
        name: formName.trim(),
        type: formType,
        balance: parseFloat(formBalance) || 0,
        isDefault: formIsDefault,
      };
      if (editingAccount) {
        await accountApi.updateAccount(editingAccount.id, data);
      } else {
        await accountApi.createAccount(data);
      }
      setModalVisible(false);
      fetchAccounts();
    } catch {
      Alert.alert('错误', '保存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setLoading(true);
    try {
      await accountApi.deleteAccount(deleteTarget.id);
      setDeleteTarget(null);
      fetchAccounts();
    } catch {
      Alert.alert('错误', '删除失败');
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (type: string) => {
    const found = ACCOUNT_TYPES.find((t) => t.value === type);
    return found ? found.label : type;
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'cash':
        return '#FA8C16';
      case 'bank':
        return '#F5222D';
      case 'alipay':
        return '#1677FF';
      case 'wechat':
        return '#07C160';
      default:
        return '#999';
    }
  };

  return (
    <View style={styles.container}>
      <LoadingOverlay visible={loading} />

      {accounts.length === 0 && !loading ? (
        <EmptyState icon="💳" message="暂无账户，点击右下角添加" />
      ) : (
        <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
          {accounts.map((account) => (
            <TouchableOpacity
              key={account.id}
              style={styles.accountCard}
              onPress={() => openEditModal(account)}
              onLongPress={() => setDeleteTarget(account)}
              activeOpacity={0.7}>
              <View style={styles.accountInfo}>
                <View style={styles.accountNameRow}>
                  <Text style={styles.accountName}>{account.name}</Text>
                  <View style={[styles.typeBadge, { backgroundColor: getTypeColor(account.type) + '1A' }]}>
                    <Text style={[styles.typeBadgeText, { color: getTypeColor(account.type) }]}>
                      {getTypeLabel(account.type)}
                    </Text>
                  </View>
                  {account.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultBadgeText}>默认</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.accountBalance}>
                  ¥{account.balance.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                </Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
          <View style={styles.bottomSpacer} />
        </ScrollView>
      )}

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={openAddModal} activeOpacity={0.8}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* 添加/编辑 Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingAccount ? '编辑账户' : '添加账户'}
            </Text>

            <Text style={styles.formLabel}>账户名称</Text>
            <TextInput
              style={styles.formInput}
              placeholder="请输入账户名称"
              placeholderTextColor="#CCC"
              value={formName}
              onChangeText={setFormName}
            />

            <Text style={styles.formLabel}>账户类型</Text>
            <View style={styles.typeRow}>
              {ACCOUNT_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeOption,
                    formType === type.value && styles.typeOptionActive,
                  ]}
                  onPress={() => setFormType(type.value)}>
                  <Text
                    style={[
                      styles.typeOptionText,
                      formType === type.value && styles.typeOptionTextActive,
                    ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.formLabel}>初始余额</Text>
            <TextInput
              style={styles.formInput}
              placeholder="0.00"
              placeholderTextColor="#CCC"
              keyboardType="decimal-pad"
              value={formBalance}
              onChangeText={setFormBalance}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>设为默认账户</Text>
              <Switch
                value={formIsDefault}
                onValueChange={setFormIsDefault}
                trackColor={{ false: '#E8E8E8', true: '#1677FF' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setModalVisible(false)}>
                <Text style={styles.modalCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmBtn} onPress={handleSave}>
                <Text style={styles.modalConfirmText}>保存</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 删除确认 */}
      <ConfirmDialog
        visible={deleteTarget !== null}
        title="删除账户"
        message={`确定要删除账户"${deleteTarget?.name}"吗？此操作不可撤销。`}
        confirmText="删除"
        confirmColor="#F5222D"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  list: {
    flex: 1,
    paddingTop: 12,
  },
  accountCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  accountInfo: {
    flex: 1,
  },
  accountNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  typeBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginRight: 6,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  defaultBadge: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: '#1677FF1A',
  },
  defaultBadgeText: {
    fontSize: 11,
    color: '#1677FF',
    fontWeight: '600',
  },
  accountBalance: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
    fontVariant: ['tabular-nums'],
  },
  chevron: {
    fontSize: 24,
    color: '#CCC',
    marginLeft: 8,
  },
  bottomSpacer: {
    height: 80,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1677FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1677FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    fontSize: 28,
    color: '#FFFFFF',
    lineHeight: 30,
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
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  typeOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 10,
    marginBottom: 8,
  },
  typeOptionActive: {
    backgroundColor: '#1677FF',
  },
  typeOptionText: {
    fontSize: 13,
    color: '#666',
  },
  typeOptionTextActive: {
    color: '#FFFFFF',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  switchLabel: {
    fontSize: 15,
    color: '#333',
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

export default AccountScreen;