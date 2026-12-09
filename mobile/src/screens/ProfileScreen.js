import React, { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest, getServerUrl } from '../api/client';
import { useApp } from '../context/AppContext';
import { scheduleDailyStudyReminder, shareCareerProgress, triggerHaptic } from '../utils/mobileHelpers';

export default function ProfileScreen({ onOpenServer, onOpenSettings }) {
  const { user, dashboard, fetchDashboard, updateProfile, logout, theme, hapticsOn, showToast } = useApp();
  const insets = useSafeAreaInsets();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [degree, setDegree] = useState(user?.degree || '');
  const [college, setCollege] = useState(user?.college || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);

  const openPrivacyInChrome = async () => {
    triggerHaptic('light', hapticsOn);
    try {
      const base = await getServerUrl();
      const privacyUrl = `${base.replace(/\/api\/?$/, '')}/privacy`;
      await Linking.openURL(privacyUrl);
    } catch {
      showToast('Could not open browser for Privacy Policy');
    }
  };

  const initials = (user?.name || 'AM')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const startEditing = () => {
    triggerHaptic('light', hapticsOn);
    setName(user?.name || '');
    setDegree(user?.degree || '');
    setCollege(user?.college || '');
    setBio(user?.bio || '');
    setEditing(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ name, degree, college, bio });
      setEditing(false);
      triggerHaptic('success', hapticsOn);
      showToast('Profile saved to MongoDB Atlas!');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    Alert.alert('Reset Progress', 'Reset all skill ratings, roadmap progress, quizzes, and badges to 0%?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await apiRequest('/progress/reset', { method: 'POST' });
          await fetchDashboard();
          showToast('Progress reset to 0% baseline');
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Permanently delete your CareerPath account and all saved progress? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            await apiRequest('/auth/account', { method: 'DELETE' });
            await logout();
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}
    >
      <Text style={[styles.mono, { color: theme.primary }]}>STUDENT PROFILE</Text>
      <Text style={styles.title}>Account & Preferences</Text>

      <View style={styles.identityCard}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 }}>
            <LinearGradient colors={[theme.primary, theme.secondary]} style={styles.avatar}>
              <Text style={styles.avatarTxt}>{initials}</Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{user?.name}</Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
              <Text style={styles.userCollege} numberOfLines={2}>
                {user?.degree || 'Computer Science'} • {user?.college || 'Tech University'}
              </Text>
              <Text style={[styles.userMeta, { color: theme.primary }]}>
                ⚡ {user?.xp || 0} XP • {dashboard?.enrolledTracks?.length || 3} Tracks
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => (editing ? setEditing(false) : startEditing())}
            style={[
              styles.editBtn,
              editing
                ? { borderColor: 'rgba(255,255,255,0.16)', backgroundColor: 'rgba(255,255,255,0.06)' }
                : { borderColor: 'rgba(16,185,129,0.45)', backgroundColor: 'rgba(16,185,129,0.16)' },
            ]}
          >
            <Ionicons
              name={editing ? 'close' : 'create-outline'}
              size={14}
              color={editing ? '#CBD5E1' : '#34D399'}
            />
            <Text style={{ color: editing ? '#CBD5E1' : '#6EE7B7', fontSize: 11, fontWeight: '700' }}>
              {editing ? 'Cancel' : 'Edit'}
            </Text>
          </TouchableOpacity>
        </View>

        {!editing && !!user?.bio && (
          <Text style={styles.bioTxt}>{user.bio}</Text>
        )}
      </View>

      {editing && (
        <View style={[styles.card, { borderColor: 'rgba(16,185,129,0.3)' }]}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput value={name} onChangeText={setName} style={styles.input} placeholder="Alex Morgan" placeholderTextColor="#64748B" />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Degree</Text>
              <TextInput value={degree} onChangeText={setDegree} style={styles.input} placeholder="B.Tech / MCA" placeholderTextColor="#64748B" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>College</Text>
              <TextInput value={college} onChangeText={setCollege} style={styles.input} placeholder="Tech University" placeholderTextColor="#64748B" />
            </View>
          </View>
          <Text style={styles.label}>Career Bio</Text>
          <TextInput value={bio} onChangeText={setBio} multiline placeholder="Share your career focus..." placeholderTextColor="#64748B" style={[styles.input, { minHeight: 56 }]} />

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <TouchableOpacity onPress={() => setEditing(false)} style={styles.cancelEditBtn}>
              <Text style={{ color: '#CBD5E1', fontSize: 12.5, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSave} disabled={saving} style={{ flex: 2 }}>
              <LinearGradient
                colors={[theme.primary, theme.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.saveBtn}
              >
                <Text style={{ color: '#FFF', fontSize: 12.5, fontWeight: '700' }}>
                  {saving ? 'Saving...' : 'Save Profile Changes'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <TouchableOpacity
        onPress={() =>
          shareCareerProgress({
            title: `${user?.name}'s CareerPath Readiness`,
            message: `I'm ${dashboard?.readinessPct ?? 0}% ready for ${dashboard?.activeTrack?.title || 'Software Developer'} on CareerPath!`,
          })
        }
        style={[styles.actionRow, { borderColor: 'rgba(16,185,129,0.3)', backgroundColor: 'rgba(16,185,129,0.1)' }]}
      >
        <Text style={{ color: '#A7F3D0', fontSize: 12.5, fontWeight: '600' }}>Share Career Progress</Text>
        <Ionicons name="share-social-outline" size={18} color="#34D399" />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={async () => {
          const r = await scheduleDailyStudyReminder(20, 0);
          showToast(r.ok ? 'Daily 8:00 PM reminder scheduled!' : r.reason);
        }}
        style={styles.actionRow}
      >
        <Text style={styles.actionTxt}>Daily 8:00 PM Study Reminder</Text>
        <Ionicons name="notifications-outline" size={18} color="#A78BFA" />
      </TouchableOpacity>

      <TouchableOpacity onPress={onOpenSettings} style={styles.actionRow}>
        <Text style={styles.actionTxt}>Theme, Haptics & Animations</Text>
        <Ionicons name="color-palette-outline" size={18} color={theme.primary} />
      </TouchableOpacity>

      <TouchableOpacity onPress={onOpenServer} style={styles.actionRow}>
        <Text style={styles.actionTxt}>Backend API Server URL</Text>
        <Ionicons name="server-outline" size={18} color="#38BDF8" />
      </TouchableOpacity>

      <TouchableOpacity onPress={openPrivacyInChrome} style={styles.actionRow}>
        <Text style={styles.actionTxt}>Privacy Policy </Text>
        <Ionicons name="open-outline" size={18} color="#10B981" />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleReset}
        style={[styles.actionRow, { borderColor: 'rgba(245,158,11,0.25)', backgroundColor: 'rgba(245,158,11,0.08)' }]}
      >
        <Text style={{ color: '#FCD34D', fontSize: 12.5, fontWeight: '600' }}>Reset All Progress to 0%</Text>
        <Ionicons name="refresh-outline" size={18} color="#FBBF24" />
      </TouchableOpacity>

      <TouchableOpacity
        onPress={logout}
        style={[styles.actionRow, { justifyContent: 'center', borderColor: 'rgba(244,63,94,0.3)', backgroundColor: 'rgba(244,63,94,0.1)' }]}
      >
        <Ionicons name="log-out-outline" size={18} color="#FDA4AF" />
        <Text style={{ color: '#FDA4AF', fontSize: 13, fontWeight: '700', marginLeft: 8 }}>Sign Out</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleDeleteAccount}
        style={[styles.actionRow, { justifyContent: 'center', borderColor: 'rgba(244,63,94,0.2)', backgroundColor: 'transparent' }]}
      >
        <Ionicons name="trash-outline" size={16} color="#FB7185" />
        <Text style={{ color: '#FB7185', fontSize: 12, fontWeight: '600', marginLeft: 8 }}>
          Delete Account Permanently
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 28 },
  mono: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.4 },
  title: { color: '#FFF', fontSize: 24, fontWeight: '700', marginTop: 4 },
  identityCard: {
    marginTop: 14,
    backgroundColor: '#111927',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
  },
  avatar: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  userName: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  userEmail: { color: '#94A3B8', fontSize: 11.5, marginTop: 2 },
  userCollege: { color: '#CBD5E1', fontSize: 11, marginTop: 2 },
  userMeta: { fontSize: 11, fontWeight: '700', marginTop: 4 },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  bioTxt: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 17,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  cancelEditBtn: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  card: {
    marginTop: 14,
    backgroundColor: '#111927',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
  },
  label: { color: '#CBD5E1', fontSize: 12, fontWeight: '600', marginTop: 10, marginBottom: 5 },
  input: {
    backgroundColor: '#0B111C',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    color: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12.5,
  },
  saveBtn: { borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#111927',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  actionTxt: { color: '#E2E8F0', fontSize: 12.5, fontWeight: '600' },
});
