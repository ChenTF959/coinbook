import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSyncStore } from '../stores/syncStore';
import { SYNC_FREQUENCY } from '../utils/constants';

const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

const SyncSettingsScreen: React.FC = () => {
  const { syncSettings, fetchSyncSettings, updateSyncSettings } = useSyncStore();

  const [syncFrequency, setSyncFrequency] = useState(SYNC_FREQUENCY.MANUAL);
  const [syncDay, setSyncDay] = useState(1);
  const [syncTime, setSyncTime] = useState('08:00');
  const [syncTransfer, setSyncTransfer] = useState(true);
  const [syncRefund, setSyncRefund] = useState(true);
  const [syncRedpacket, setSyncRedpacket] = useState(true);
  const [syncInvestment, setSyncInvestment] = useState(false);
  const [autoConfirm, setAutoConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSyncSettings();
  }, []);

  useEffect(() => {
    if (syncSettings) {
      setSyncFrequency(syncSettings.syncFrequency);
      setSyncDay(syncSettings.syncDay);
      setSyncTime(syncSettings.syncTime);
      setSyncTransfer(syncSettings.syncTransfer);
      setSyncRefund(syncSettings.syncRefund);
      setSyncRedpacket(syncSettings.syncRedpacket);
      setSyncInvestment(syncSettings.syncInvestment);
      setAutoConfirm(syncSettings.autoConfirm);
    }
  }, [syncSettings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSyncSettings({
        syncFrequency,
        syncDay,
        syncTime,
        syncTransfer,
        syncRefund,
        syncRedpacket,
        syncInvestment,
        autoConfirm,
      });
      Alert.alert('成功', '同步设置已保存');
    } catch {
      Alert.alert('错误', '保存失败');
    } finally {
      setSaving(false);
    }
  };

  const frequencyLabel = (freq: number) => {
    switch (freq) {
      case SYNC_FREQUENCY.MANUAL:
        return '手动同步';
      case SYNC_FREQUENCY.DAILY:
        return '每日自动';
      case SYNC_FREQUENCY.WEEKLY:
        return '每周自动';
      default:
        return '';
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* 同步频率 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>同步频率</Text>
        {[SYNC_FREQUENCY.MANUAL, SYNC_FREQUENCY.DAILY, SYNC_FREQUENCY.WEEKLY].map((freq) => (
          <TouchableOpacity
            key={freq}
            style={styles.radioRow}
            onPress={() => setSyncFrequency(freq)}
            activeOpacity={0.6}>
            <Text style={styles.radioLabel}>{frequencyLabel(freq)}</Text>
            <View style={[styles.radio, syncFrequency === freq && styles.radioActive]}>
              {syncFrequency === freq && <View style={styles.radioDot} />}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* 每周: 日期和时间选择 */}
      {syncFrequency === SYNC_FREQUENCY.WEEKLY && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>同步日期</Text>
          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((day, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.weekdayBtn,
                  syncDay === index + 1 && styles.weekdayBtnActive,
                ]}
                onPress={() => setSyncDay(index + 1)}>
                <Text
                  style={[
                    styles.weekdayText,
                    syncDay === index + 1 && styles.weekdayTextActive,
                  ]}>
                  {day}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.sectionTitle}>同步时间</Text>
          <View style={styles.timeRow}>
            {['00:00', '06:00', '08:00', '12:00', '18:00', '22:00'].map((time) => (
              <TouchableOpacity
                key={time}
                style={[styles.timeBtn, syncTime === time && styles.timeBtnActive]}
                onPress={() => setSyncTime(time)}>
                <Text style={[styles.timeText, syncTime === time && styles.timeTextActive]}>
                  {time}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* 内容过滤 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>内容过滤</Text>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>转账记录</Text>
          <Switch
            value={syncTransfer}
            onValueChange={setSyncTransfer}
            trackColor={{ false: '#E8E8E8', true: '#1677FF' }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>退款记录</Text>
          <Switch
            value={syncRefund}
            onValueChange={setSyncRefund}
            trackColor={{ false: '#E8E8E8', true: '#1677FF' }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>红包记录</Text>
          <Switch
            value={syncRedpacket}
            onValueChange={setSyncRedpacket}
            trackColor={{ false: '#E8E8E8', true: '#1677FF' }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={[styles.switchRow, styles.switchRowLast]}>
          <Text style={styles.switchLabel}>理财收益</Text>
          <Switch
            value={syncInvestment}
            onValueChange={setSyncInvestment}
            trackColor={{ false: '#E8E8E8', true: '#1677FF' }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* 账户匹配 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>关联账户</Text>
        <View style={styles.linkedAccount}>
          <View style={[styles.platformBadge, { backgroundColor: '#1677FF' }]}>
            <Text style={styles.platformBadgeText}>支付宝</Text>
          </View>
          <Text style={styles.linkedAccountName}>已关联</Text>
        </View>
        <View style={[styles.linkedAccount, styles.linkedAccountLast]}>
          <View style={[styles.platformBadge, { backgroundColor: '#07C160' }]}>
            <Text style={styles.platformBadgeText}>微信</Text>
          </View>
          <Text style={styles.linkedAccountName}>已关联</Text>
        </View>
      </View>

      {/* 自动确认 */}
      <View style={styles.section}>
        <View style={[styles.switchRow, styles.switchRowLast]}>
          <Text style={styles.switchLabel}>自动确认</Text>
          <Text style={styles.switchHint}>同步后自动确认账单</Text>
          <Switch
            value={autoConfirm}
            onValueChange={setAutoConfirm}
            trackColor={{ false: '#E8E8E8', true: '#1677FF' }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* 保存 */}
      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={handleSave}
        disabled={saving}
        activeOpacity={0.8}>
        <Text style={styles.saveBtnText}>{saving ? '保存中...' : '保存设置'}</Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },
  radioLabel: {
    fontSize: 15,
    color: '#333',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D9D9D9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: '#1677FF',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1677FF',
  },
  weekdayRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  weekdayBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    marginBottom: 8,
  },
  weekdayBtnActive: {
    backgroundColor: '#1677FF',
  },
  weekdayText: {
    fontSize: 13,
    color: '#666',
  },
  weekdayTextActive: {
    color: '#FFFFFF',
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  timeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    marginBottom: 8,
  },
  timeBtnActive: {
    backgroundColor: '#1677FF',
  },
  timeText: {
    fontSize: 13,
    color: '#666',
  },
  timeTextActive: {
    color: '#FFFFFF',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },
  switchRowLast: {
    borderBottomWidth: 0,
  },
  switchLabel: {
    fontSize: 15,
    color: '#333',
  },
  switchHint: {
    fontSize: 12,
    color: '#999',
    flex: 1,
    marginLeft: 8,
  },
  linkedAccount: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },
  linkedAccountLast: {
    borderBottomWidth: 0,
  },
  platformBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginRight: 12,
  },
  platformBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  linkedAccountName: {
    fontSize: 14,
    color: '#52C41A',
    fontWeight: '500',
  },
  saveBtn: {
    backgroundColor: '#1677FF',
    marginHorizontal: 16,
    marginTop: 24,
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
  bottomSpacer: {
    height: 32,
  },
});

export default SyncSettingsScreen;