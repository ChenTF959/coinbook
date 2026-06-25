import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import { useAuthStore } from '../stores/authStore';
import ConfirmDialog from '../components/ConfirmDialog';

interface MenuItem {
  label: string;
  action: () => void;
  color?: string;
  showChevron?: boolean;
}

const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, logout } = useAuthStore();
  const [darkMode, setDarkMode] = React.useState(false);
  const [logoutDialogVisible, setLogoutDialogVisible] = React.useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      setLogoutDialogVisible(false);
    } catch {
      Alert.alert('错误', '退出登录失败');
    }
  };

  const maskPhone = (phone: string) => {
    if (!phone || phone.length < 7) return phone;
    return phone.slice(0, 3) + '****' + phone.slice(-4);
  };

  const getInitial = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  const menuItems: MenuItem[] = [
    {
      label: '同步设置',
      action: () => navigation.navigate('SyncSettings'),
      showChevron: true,
    },
    {
      label: '数据导出',
      action: () => Alert.alert('提示', '数据导出功能开发中'),
      showChevron: true,
    },
    {
      label: '备份与恢复',
      action: () => Alert.alert('提示', '备份与恢复功能开发中'),
      showChevron: true,
    },
    {
      label: '深色模式',
      action: () => setDarkMode(!darkMode),
      showChevron: false,
    },
    {
      label: '帮助中心',
      action: () => Alert.alert('提示', '帮助中心功能开发中'),
      showChevron: true,
    },
    {
      label: '关于我们',
      action: () => Alert.alert('关于', 'CoinBook v1.0.0\n智能记账，轻松管理'),
      showChevron: true,
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* 用户信息卡片 */}
      <View style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitial(user?.nickname || '')}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.nickname}>{user?.nickname || '未设置昵称'}</Text>
          <Text style={styles.phone}>{maskPhone(user?.phone || '')}</Text>
        </View>
      </View>

      {/* 菜单列表 */}
      <View style={styles.menuSection}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.menuItem,
              index === menuItems.length - 1 && styles.menuItemLast,
            ]}
            onPress={item.action}
            activeOpacity={0.6}>
            <Text style={[styles.menuLabel, item.color && { color: item.color }]}>
              {item.label}
            </Text>
            <View style={styles.menuRight}>
              {item.label === '深色模式' ? (
                <Switch
                  value={darkMode}
                  onValueChange={(val) => setDarkMode(val)}
                  trackColor={{ false: '#E8E8E8', true: '#1677FF' }}
                  thumbColor="#FFFFFF"
                />
              ) : item.showChevron ? (
                <Text style={styles.chevron}>›</Text>
              ) : null}
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* 退出登录 */}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => setLogoutDialogVisible(true)}
        activeOpacity={0.7}>
        <Text style={styles.logoutText}>退出登录</Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />

      <ConfirmDialog
        visible={logoutDialogVisible}
        title="退出登录"
        message="确定要退出当前账号吗？"
        confirmText="退出"
        confirmColor="#F5222D"
        onConfirm={handleLogout}
        onCancel={() => setLogoutDialogVisible(false)}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
  userCard: {
    backgroundColor: '#1677FF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  userInfo: {
    flex: 1,
  },
  nickname: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  menuSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F0F0F0',
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuLabel: {
    fontSize: 15,
    color: '#333',
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chevron: {
    fontSize: 20,
    color: '#CCC',
  },
  logoutBtn: {
    marginHorizontal: 16,
    marginTop: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  logoutText: {
    fontSize: 16,
    color: '#F5222D',
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 32,
  },
});

export default ProfileScreen;