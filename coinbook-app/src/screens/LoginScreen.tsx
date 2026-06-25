import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuthStore } from '../stores/authStore';
import { authApi } from '../services/api';
import LoadingOverlay from '../components/LoadingOverlay';

const LoginScreen: React.FC = () => {
  const { login, register } = useAuthStore();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [codeCountdown, setCodeCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCountdown = () => {
    setCodeCountdown(60);
    timerRef.current = setInterval(() => {
      setCodeCountdown((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSendCode = async () => {
    if (!phone || phone.length < 11) {
      Alert.alert('提示', '请输入正确的手机号');
      return;
    }
    if (codeCountdown > 0) return;
    try {
      await authApi.sendCode(phone);
      startCountdown();
      Alert.alert('成功', '验证码已发送');
    } catch {
      Alert.alert('错误', '发送验证码失败');
    }
  };

  const handleLogin = async () => {
    if (!phone || phone.length < 11) {
      Alert.alert('提示', '请输入正确的手机号');
      return;
    }
    if (!password) {
      Alert.alert('提示', '请输入密码');
      return;
    }
    setLoading(true);
    try {
      await login(phone, password);
    } catch {
      Alert.alert('错误', '登录失败，请检查手机号和密码');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!phone || phone.length < 11) {
      Alert.alert('提示', '请输入正确的手机号');
      return;
    }
    if (!code) {
      Alert.alert('提示', '请输入验证码');
      return;
    }
    if (!password) {
      Alert.alert('提示', '请设置密码');
      return;
    }
    setLoading(true);
    try {
      await register(phone, password, code);
    } catch {
      Alert.alert('错误', '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LoadingOverlay visible={loading} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Logo / 标题 */}
        <View style={styles.logoSection}>
          <Text style={styles.logoText}>CoinBook</Text>
          <Text style={styles.logoSubtitle}>智能记账，轻松管理</Text>
        </View>

        {/* Tab 切换 */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'login' && styles.tabActive]}
            onPress={() => setActiveTab('login')}>
            <Text style={[styles.tabText, activeTab === 'login' && styles.tabTextActive]}>
              登录
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'register' && styles.tabActive]}
            onPress={() => setActiveTab('register')}>
            <Text style={[styles.tabText, activeTab === 'register' && styles.tabTextActive]}>
              注册
            </Text>
          </TouchableOpacity>
        </View>

        {/* 表单 */}
        <View style={styles.formSection}>
          {/* 手机号 */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>手机号</Text>
            <View style={styles.phoneRow}>
              <View style={styles.countryCode}>
                <Text style={styles.countryCodeText}>+86</Text>
              </View>
              <TextInput
                style={styles.phoneInput}
                placeholder="请输入手机号"
                placeholderTextColor="#CCC"
                keyboardType="phone-pad"
                maxLength={11}
                value={phone}
                onChangeText={setPhone}
              />
            </View>
          </View>

          {/* 验证码（注册模式） */}
          {activeTab === 'register' && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>验证码</Text>
              <View style={styles.codeRow}>
                <TextInput
                  style={styles.codeInput}
                  placeholder="请输入验证码"
                  placeholderTextColor="#CCC"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={code}
                  onChangeText={setCode}
                />
                <TouchableOpacity
                  style={[
                    styles.codeBtn,
                    (codeCountdown > 0 || phone.length < 11) && styles.codeBtnDisabled,
                  ]}
                  onPress={handleSendCode}
                  disabled={codeCountdown > 0 || phone.length < 11}>
                  <Text
                    style={[
                      styles.codeBtnText,
                      (codeCountdown > 0 || phone.length < 11) && styles.codeBtnTextDisabled,
                    ]}>
                    {codeCountdown > 0 ? `${codeCountdown}s` : '获取验证码'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* 密码 */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
              {activeTab === 'register' ? '设置密码' : '密码'}
            </Text>
            <TextInput
              style={styles.passwordInput}
              placeholder="请输入密码"
              placeholderTextColor="#CCC"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {/* 提交按钮 */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={activeTab === 'login' ? handleLogin : handleRegister}
            activeOpacity={0.8}>
            <Text style={styles.submitBtnText}>
              {activeTab === 'login' ? '登录' : '注册'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* 协议 */}
        <Text style={styles.agreement}>
          登录即同意
          <Text style={styles.agreementLink}>《用户协议》</Text>
          和
          <Text style={styles.agreementLink}>《隐私政策》</Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 40,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1677FF',
    letterSpacing: 2,
  },
  logoSubtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 15,
    color: '#999',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#1677FF',
  },
  formSection: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countryCode: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    marginRight: 10,
  },
  countryCodeText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '600',
  },
  phoneInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  codeInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginRight: 10,
  },
  codeBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#1677FF',
    borderRadius: 10,
  },
  codeBtnDisabled: {
    backgroundColor: '#E8E8E8',
  },
  codeBtnText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  codeBtnTextDisabled: {
    color: '#999',
  },
  passwordInput: {
    fontSize: 15,
    color: '#333',
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  submitBtn: {
    backgroundColor: '#1677FF',
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitBtnText: {
    fontSize: 17,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  agreement: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    lineHeight: 18,
  },
  agreementLink: {
    color: '#1677FF',
  },
});

export default LoginScreen;