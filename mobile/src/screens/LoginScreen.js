import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { getServerUrl } from '../api/client';
import { triggerHaptic } from '../utils/mobileHelpers';

export default function LoginScreen({ onOpenServer, onOpenSettings }) {
  const { login, register, serverUrl, theme, hapticsOn } = useApp();
  const insets = useSafeAreaInsets();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [degree, setDegree] = useState('');
  const [college, setCollege] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotVerified, setForgotVerified] = useState(false);

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    triggerHaptic('light', hapticsOn);
    try {
      if (mode === 'login') {
        await login(email, password);
        triggerHaptic('success', hapticsOn);
      } else if (mode === 'register') {
        await register({ name, email, password, degree, college });
        triggerHaptic('success', hapticsOn);
      } else {
        const base = await getServerUrl();
        const res = await fetch(`${base}/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            newPassword: forgotVerified ? newPassword : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Reset failed');
        if (!forgotVerified) {
          setForgotVerified(true);
          setInfo(data.message);
        } else {
          setInfo(data.message);
          setMode('login');
          setForgotVerified(false);
          setPassword(newPassword);
          setNewPassword('');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          { paddingTop: Math.max(20, insets.top + 12), paddingBottom: Math.max(28, insets.bottom + 16) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <TouchableOpacity
            onPress={() => {
              setError('');
              setInfo('');
              if (mode !== 'login') {
                setMode('login');
                setForgotVerified(false);
              } else {
                setEmail('mohana2004rp@gmail.com');
                setPassword('password123');
                setInfo('Demo student credentials loaded.');
              }
            }}
            style={styles.backBtn}
          >
            <Ionicons name="arrow-back" size={18} color="#FFF" />
          </TouchableOpacity>

          <View style={styles.brandBadge}>
            <Image
              source={require('../../assets/icon.png')}
              style={{ width: 24, height: 24, borderRadius: 7 }}
            />
            <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '700' }}>
              Career<Text style={{ color: '#38BDF8' }}>Path</Text>
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 26 }}>
          <Text style={styles.title}>
            {mode === 'login' ? 'Welcome Back' : mode === 'register' ? 'Create Account' : 'Reset Password'}
          </Text>
          <Text style={styles.subtitle}>
            {mode === 'login'
              ? 'Sign in to continue your personalized tech career roadmap.'
              : mode === 'register'
              ? 'Build your profile to unlock skill ratings, roadmaps, and badges.'
              : 'Verify your college email to set a fresh password.'}
          </Text>
        </View>

        <View style={styles.authCard}>
          <View style={styles.tagRow}>
            <View style={[styles.dot, { backgroundColor: theme.primary }]} />
            <Text style={[styles.tagTxt, { color: theme.primary }]}>
              {mode === 'login'
                ? 'AUTH // LOGIN'
                : mode === 'register'
                ? 'AUTH // REGISTER'
                : 'AUTH // RECOVERY'}
            </Text>
          </View>

          {mode === 'register' && (
            <>
              <Text style={styles.label}>Full Name</Text>
              <View style={styles.inputBox}>
                <Ionicons name="person-outline" size={17} color={theme.primary} />
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Alex Morgan"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </View>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Degree</Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="school-outline" size={16} color={theme.primary} />
                    <TextInput
                      value={degree}
                      onChangeText={setDegree}
                      placeholder="B.Tech / MCA"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>College</Text>
                  <View style={styles.inputBox}>
                    <Ionicons name="business-outline" size={16} color={theme.primary} />
                    <TextInput
                      value={college}
                      onChangeText={setCollege}
                      placeholder="Tech University"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                </View>
              </View>
            </>
          )}

          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputBox}>
            <Ionicons name="mail-outline" size={17} color={theme.primary} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="alex@university.edu"
              placeholderTextColor="#64748B"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
          </View>

          {mode !== 'forgot' && (
            <>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputBox}>
                <Ionicons name="lock-closed-outline" size={17} color={theme.primary} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor="#64748B"
                  secureTextEntry={!showPass}
                  style={styles.input}
                />
                <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={18}
                    color="#94A3B8"
                  />
                </TouchableOpacity>
              </View>
            </>
          )}

          {mode === 'forgot' && forgotVerified && (
            <>
              <Text style={styles.label}>New Password</Text>
              <View style={styles.inputBox}>
                <Ionicons name="key-outline" size={17} color={theme.primary} />
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="Enter new password (6+ chars)"
                  placeholderTextColor="#64748B"
                  secureTextEntry
                  style={styles.input}
                />
              </View>
            </>
          )}

          {mode === 'login' && (
            <TouchableOpacity
              onPress={() => {
                setMode('forgot');
                setError('');
                setInfo('');
              }}
              style={{ alignSelf: 'flex-end', marginTop: 10 }}
            >
              <Text style={styles.forgotTxt}>Forgot Password?</Text>
            </TouchableOpacity>
          )}

          {!!error && <Text style={styles.errorBox}>{error}</Text>}
          {!!info && <Text style={styles.infoBox}>{info}</Text>}

          <TouchableOpacity onPress={handleSubmit} disabled={loading} activeOpacity={0.85} style={{ marginTop: 16 }}>
            <LinearGradient
              colors={[theme.primary, theme.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.signInBtn}
            >
              <Ionicons
                name={mode === 'login' ? 'log-in-outline' : mode === 'register' ? 'person-add-outline' : 'key-outline'}
                size={18}
                color="#FFF"
              />
              <Text style={styles.signInTxt}>
                {loading
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                  ? 'Create Account'
                  : forgotVerified
                  ? 'Update Password'
                  : 'Verify Email'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={onOpenServer} style={styles.serverRow}>
            <Ionicons name="server-outline" size={14} color="#5B9BD5" />
            <Text style={styles.serverTxt} numberOfLines={1}>
              Server: {serverUrl} (Change)
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', marginTop: 12 }}>
            <Text style={{ color: '#94A3B8', fontSize: 13 }}>
              {mode === 'login' ? 'New to CareerPath? ' : 'Already have an account? '}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setError('');
                setInfo('');
              }}
            >
              <Text style={{ color: theme.primary, fontSize: 13, fontWeight: '700' }}>
                {mode === 'login' ? 'Create Account' : 'Back to Sign In'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => {
              setMode('login');
              setEmail('mohana2004rp@gmail.com');
              setPassword('password123');
              setInfo('Demo account filled.');
            }}
            style={styles.demoChip}
          >
            <Ionicons name="sparkles" size={12} color="#34D399" />
            <Text style={{ color: '#94A3B8', fontSize: 11 }}>Quick Fill Demo Student Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <TouchableOpacity
        onPress={onOpenSettings}
        style={[styles.gearBtn, { bottom: Math.max(20, insets.bottom + 10) }]}
      >
        <Ionicons name="settings" size={20} color="#CBD5E1" />
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, flexGrow: 1 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#151E2E',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(17,25,39,0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  title: { color: '#FFF', fontSize: 28, fontWeight: '700' },
  subtitle: { color: '#8B9BB4', fontSize: 13.5, marginTop: 6, lineHeight: 20, maxWidth: 300 },
  authCard: {
    marginTop: 22,
    backgroundColor: 'rgba(17, 25, 39, 0.95)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 20,
  },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  tagTxt: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  label: { color: '#E2E8F0', fontSize: 13, fontWeight: '600', marginTop: 14, marginBottom: 6 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0B111C',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  input: { flex: 1, color: '#FFF', fontSize: 13.5, paddingVertical: 2 },
  forgotTxt: { color: '#38BDF8', fontSize: 12.5, fontWeight: '600' },
  errorBox: {
    marginTop: 12,
    color: '#FDA4AF',
    backgroundColor: 'rgba(244,63,94,0.12)',
    padding: 10,
    borderRadius: 12,
    fontSize: 12,
  },
  infoBox: {
    marginTop: 12,
    color: '#6EE7B7',
    backgroundColor: 'rgba(16,185,129,0.12)',
    padding: 10,
    borderRadius: 12,
    fontSize: 12,
  },
  signInBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingVertical: 14,
  },
  signInTxt: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  footer: { marginTop: 20, alignItems: 'center' },
  serverRow: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '95%' },
  serverTxt: { color: '#5B9BD5', fontSize: 11 },
  demoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  gearBtn: {
    position: 'absolute',
    right: 20,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
