import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  apiRequest,
  getDefaultServerUrl,
  getLocalServerUrl,
  getServerUrl,
  RENDER_SERVER_URL,
  setServerUrl,
} from '../api/client';
import { useApp } from '../context/AppContext';
import { THEMES } from '../theme/colors';
import { scheduleDailyStudyReminder, triggerHaptic } from '../utils/mobileHelpers';

const RATING_LABELS = ['Unrated', 'Beginner', 'Basic', 'Proficient', 'Strong', 'Expert'];

export function ServerConfigModal({ visible, onClose }) {
  const { refreshServerDisplay, showToast } = useApp();
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (visible) {
      getServerUrl().then(setUrl);
      setStatus(null);
    }
  }, [visible]);

  const handleSave = async (target) => {
    setTesting(true);
    setStatus(null);
    const cleaned = (target || getDefaultServerUrl()).trim().replace(/\/+$/, '');
    try {
      const res = await fetch(`${cleaned}/health`);
      const data = await res.json();
      if (!res.ok) throw new Error('Health failed');
      await setServerUrl(cleaned);
      await refreshServerDisplay();
      setStatus({ ok: true, msg: `Connected (${data.database || 'MongoDB Atlas'})` });
      showToast('Server connected!');
    } catch {
      await setServerUrl(cleaned);
      await refreshServerDisplay();
      setStatus({ ok: false, msg: 'Could not reach /health, saved URL locally.' });
    } finally {
      setTesting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.modalHeader}>
            <Text style={styles.monoSky}>API SERVER ENDPOINT</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>
          <Text style={styles.subText}>
            Connect Expo Go to your live Render Cloud backend or your local PC Node.js server.
          </Text>
          <TextInput
            value={url}
            onChangeText={setUrl}
            placeholder="https://mobile-app-1-mw0u.onrender.com/api"
            placeholderTextColor="#64748B"
            autoCapitalize="none"
            style={styles.input}
          />
          <View style={styles.chipRow}>
            <TouchableOpacity
              onPress={() => setUrl(RENDER_SERVER_URL)}
              style={styles.chipGreen}
            >
              <Text style={styles.chipGreenTxt}>Render Cloud (Default)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setUrl(getLocalServerUrl())}
              style={styles.chipDark}
            >
              <Text style={styles.chipDarkTxt}>Local Expo Host</Text>
            </TouchableOpacity>
          </View>
          {status && (
            <Text style={[styles.statusTxt, { color: status.ok ? '#34D399' : '#FBBF24' }]}>
              {status.msg}
            </Text>
          )}
          <View style={styles.rowEnd}>
            <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelTxt}>Close</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleSave(url)} disabled={testing}>
              <LinearGradient colors={['#10B981', '#0EA5E9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveGrad}>
                <Text style={styles.saveTxt}>{testing ? 'Checking...' : 'Test & Save'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function SettingsModal({ visible, onClose, onOpenServer }) {
  const { themeId, selectTheme, hapticsOn, toggleHaptics, animationsOn, toggleAnimations } = useApp();
  const [remMsg, setRemMsg] = useState('');

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.modalHeader}>
            <Text style={styles.monoGreen}>MOBILE APP SETTINGS</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionLabel}>Color Palette</Text>
          <View style={styles.paletteRow}>
            {Object.values(THEMES).map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => {
                  triggerHaptic('light', hapticsOn);
                  selectTheme(t.id);
                }}
                style={[
                  styles.paletteBox,
                  themeId === t.id && { borderColor: t.primary, backgroundColor: 'rgba(255,255,255,0.08)' },
                ]}
              >
                <View style={{ flexDirection: 'row', gap: 5 }}>
                  <View style={[styles.dot, { backgroundColor: t.primary }]} />
                  <View style={[styles.dot, { backgroundColor: t.secondary }]} />
                </View>
                <Text style={styles.paletteName}>{t.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity onPress={toggleAnimations} style={styles.settingRow}>
            <Text style={styles.settingTxt}>Orbital & Ambient Animations</Text>
            <Text style={[styles.badgeTxt, { color: animationsOn ? '#34D399' : '#64748B' }]}>
              {animationsOn ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={toggleHaptics} style={styles.settingRow}>
            <Text style={styles.settingTxt}>Haptic Vibration Feedback</Text>
            <Text style={[styles.badgeTxt, { color: hapticsOn ? '#34D399' : '#64748B' }]}>
              {hapticsOn ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={async () => {
              const r = await scheduleDailyStudyReminder(20, 0);
              setRemMsg(r.ok ? 'Daily 8:00 PM reminder scheduled!' : r.reason);
            }}
            style={styles.settingRow}
          >
            <Text style={[styles.settingTxt, { color: '#FBBF24' }]}>Daily 8:00 PM Study Reminder</Text>
            <Text style={styles.badgeTxt}>Enable</Text>
          </TouchableOpacity>
          {!!remMsg && <Text style={{ color: '#34D399', fontSize: 11, marginTop: 6 }}>{remMsg}</Text>}

          {onOpenServer && (
            <TouchableOpacity
              onPress={() => {
                onClose();
                onOpenServer();
              }}
              style={styles.settingRow}
            >
              <Text style={[styles.settingTxt, { color: '#38BDF8' }]}>Configure Server URL</Text>
              <Text style={[styles.badgeTxt, { color: '#38BDF8' }]}>Change</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

export function AssessSkillsModal({ visible, onClose, trackId, trackTitle, onSaved }) {
  const { theme, hapticsOn } = useApp();
  const [skills, setSkills] = useState([]);
  const [ratings, setRatings] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible || !trackId) return;
    setLoading(true);
    apiRequest(`/skills/${trackId}`)
      .then((data) => {
        setSkills(data.skills || []);
        const map = {};
        for (const s of data.skills || []) map[s.id] = s.rating || 0;
        setRatings(map);
      })
      .finally(() => setLoading(false));
  }, [visible, trackId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = Object.entries(ratings).map(([skillId, rating]) => ({ skillId, rating }));
      const res = await apiRequest(`/skills/${trackId}/rate`, {
        method: 'PUT',
        body: JSON.stringify({ ratings: payload }),
      });
      triggerHaptic('success', hapticsOn);
      onSaved?.(res);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.sheetBackdrop}>
        <View style={styles.sheet}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={[styles.monoGreen, { color: theme.primary }]}>SKILL ASSESSMENT (1-5)</Text>
              <Text style={styles.sheetTitle}>{trackTitle}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          <ScrollView style={{ maxHeight: 440 }} showsVerticalScrollIndicator={false}>
            {loading ? (
              <ActivityIndicator color={theme.primary} style={{ marginVertical: 40 }} />
            ) : (
              skills.map((skill) => {
                const val = ratings[skill.id] || 0;
                return (
                  <View key={skill.id} style={styles.skillBox}>
                    <View style={styles.modalHeader}>
                      <Text style={styles.skillName}>{skill.name}</Text>
                      <Text style={styles.catBadge}>{skill.category}</Text>
                    </View>
                    <Text style={styles.skillDesc}>{skill.description}</Text>
                    <View style={styles.ratingRow}>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        {[1, 2, 3, 4, 5].map((num) => {
                          const active = val >= num;
                          return (
                            <TouchableOpacity
                              key={num}
                              onPress={() => {
                                triggerHaptic('light', hapticsOn);
                                setRatings((prev) => ({
                                  ...prev,
                                  [skill.id]: prev[skill.id] === num ? 0 : num,
                                }));
                              }}
                              style={[
                                styles.numBtn,
                                active && { backgroundColor: theme.primary, borderColor: theme.primary },
                              ]}
                            >
                              <Text style={[styles.numTxt, active && { color: '#FFF' }]}>{num}</Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                      <Text style={[styles.ratingLbl, { color: theme.primary }]}>
                        {RATING_LABELS[val]}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>

          <TouchableOpacity onPress={handleSave} disabled={saving} style={{ marginTop: 12 }}>
            <LinearGradient
              colors={[theme.primary, theme.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.fullBtn}
            >
              <Text style={styles.saveTxt}>
                {saving ? 'Calculating Readiness...' : 'Save & Calculate Readiness'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export function TrackDetailsModal({ visible, track, analytics, onClose, onAssess, onOpenRoadmap }) {
  if (!track) return null;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.sheetBackdrop}>
        <View style={styles.sheet}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.monoGreen}>CAREER INTELLIGENCE</Text>
              <Text style={styles.sheetTitle}>{track.title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>
          <Text style={[styles.subText, { marginTop: 10, color: '#CBD5E1' }]}>{track.overview}</Text>
          <View style={styles.metaGrid}>
            <View style={styles.metaBox}>
              <Text style={styles.metaLbl}>Salary</Text>
              <Text style={styles.metaVal}>{track.avg_salary}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLbl}>Demand</Text>
              <Text style={styles.metaVal}>{track.demand_level}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLbl}>ETA</Text>
              <Text style={styles.metaVal}>{analytics?.estimated_weeks || 8}w</Text>
            </View>
          </View>
          {analytics?.recommendation && (
            <View style={styles.pyBox}>
              <Text style={styles.monoGreen}>PYTHON ENGINE ({analytics.engine})</Text>
              <Text style={{ color: '#E2E8F0', fontSize: 12, marginTop: 4 }}>{analytics.recommendation}</Text>
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            <TouchableOpacity
              onPress={() => {
                onClose();
                onAssess();
              }}
              style={[styles.halfBtn, { backgroundColor: '#10B981' }]}
            >
              <Text style={styles.saveTxt}>Assess Skills</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                onClose();
                onOpenRoadmap();
              }}
              style={[styles.halfBtn, { backgroundColor: 'rgba(14,165,233,0.16)', borderWidth: 1, borderColor: 'rgba(56,189,248,0.4)' }]}
            >
              <Text style={{ color: '#38BDF8', fontWeight: '700', fontSize: 12.5 }}>Open Roadmap</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function RocketBoostModal({ visible, onClose, dashboard, onAction }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.card, { borderColor: 'rgba(236,72,153,0.35)' }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.monoGreen, { color: '#F472B6' }]}>CAREER SPRINT BOOSTER</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>
          <View style={styles.skillBox}>
            <Text style={{ color: '#94A3B8', fontSize: 11 }}>Active Focus</Text>
            <Text style={{ color: '#FFF', fontSize: 16, fontWeight: '700', marginTop: 2 }}>
              {dashboard?.activeTrack?.title || 'Software Developer'}
            </Text>
            <Text style={{ color: '#6EE7B7', fontSize: 12, marginTop: 6 }}>
              {dashboard?.analytics?.recommendation || 'Complete a quick self-check or Tech Quiz!'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              onClose();
              onAction('assess');
            }}
            style={styles.boostRow}
          >
            <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13 }}>Quick Skill Self-Check</Text>
            <Ionicons name="arrow-forward" size={16} color="#10B981" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onClose();
              onAction('quiz');
            }}
            style={[styles.boostRow, { borderColor: 'rgba(139,92,246,0.35)', backgroundColor: 'rgba(139,92,246,0.1)' }]}
          >
            <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13 }}>Take 5-Question Tech Quiz</Text>
            <Ionicons name="arrow-forward" size={16} color="#A78BFA" />
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const PRIVACY_SECTIONS = [
  [
    '1. Information We Collect',
    'CareerPath stores only your profile details (name, email, degree, college, bio) and learning activity (1-5 skill ratings, roadmap completions, quiz scores, bookmarks, XP, and badges). We do not sell your data or run third-party ad trackers.',
  ],
  [
    '2. Security & Storage',
    'Passwords are hashed with bcryptjs and sessions are secured via signed JWT tokens. Cloud progress is persisted in MongoDB Atlas, with local device caching for offline access.',
  ],
  [
    '3. Mobile Permissions',
    'We request only Internet/Network state to sync your roadmap, optional Notifications for your daily 8:00 PM study reminder, and optional Haptics/Vibration. We never access GPS location, contacts, camera, or microphone.',
  ],
  [
    '4. Your Data Controls',
    'You can edit your profile or reset all progress to 0% anytime in the Profile tab. To request full account deletion, contact student@college.edu.',
  ],
];

export function PrivacyPolicyModal({ visible, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.sheetBackdrop}>
        <View style={styles.sheet}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.monoGreen}>PRIVACY POLICY</Text>
              <Text style={styles.sheetTitle}>CareerPath Data & Privacy</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>
          <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 6 }}>
            Effective Date: Dec 8, 2026 • com.careerpath.roadmap
          </Text>
          <ScrollView style={{ maxHeight: 380, marginTop: 10 }} showsVerticalScrollIndicator={false}>
            {PRIVACY_SECTIONS.map(([title, body]) => (
              <View key={title} style={styles.skillBox}>
                <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '700' }}>{title}</Text>
                <Text style={{ color: '#CBD5E1', fontSize: 11.5, lineHeight: 17, marginTop: 4 }}>{body}</Text>
              </View>
            ))}
          </ScrollView>
          <TouchableOpacity onPress={onClose} style={{ marginTop: 12 }}>
            <LinearGradient colors={['#10B981', '#0EA5E9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.fullBtn}>
              <Text style={styles.saveTxt}>Close</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    padding: 18,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: '#111927',
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 18,
  },
  sheet: {
    backgroundColor: '#101826',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    padding: 18,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeBtn: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    padding: 6,
    borderRadius: 10,
  },
  monoSky: { color: '#38BDF8', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  monoGreen: { color: '#10B981', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  sheetTitle: { color: '#FFF', fontSize: 18, fontWeight: '700', marginTop: 2 },
  subText: { color: '#94A3B8', fontSize: 12, marginTop: 6, lineHeight: 18 },
  input: {
    marginTop: 12,
    backgroundColor: '#0A0F1A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    color: '#FFF',
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 12.5,
  },
  chipRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  chipGreen: { backgroundColor: 'rgba(16,185,129,0.15)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  chipGreenTxt: { color: '#6EE7B7', fontSize: 11, fontWeight: '600' },
  chipDark: { backgroundColor: 'rgba(255,255,255,0.06)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  chipDarkTxt: { color: '#CBD5E1', fontSize: 11, fontWeight: '600' },
  statusTxt: { marginTop: 10, fontSize: 12 },
  rowEnd: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 16, alignItems: 'center' },
  cancelBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)' },
  cancelTxt: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  saveGrad: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  saveTxt: { color: '#FFF', fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  sectionLabel: { color: '#FFF', fontSize: 12.5, fontWeight: '700', marginTop: 14, marginBottom: 8 },
  paletteRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  paletteBox: {
    flex: 1,
    backgroundColor: '#0B111C',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 10,
  },
  dot: { width: 11, height: 11, borderRadius: 6 },
  paletteName: { color: '#E2E8F0', fontSize: 10.5, fontWeight: '600', marginTop: 6 },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#0B111C',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 8,
  },
  settingTxt: { color: '#E2E8F0', fontSize: 12.5, fontWeight: '500' },
  badgeTxt: { color: '#10B981', fontSize: 11, fontWeight: '700' },
  skillBox: {
    backgroundColor: '#0B111C',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 12,
    marginTop: 10,
  },
  skillName: { color: '#FFF', fontSize: 13, fontWeight: '700', flex: 1 },
  catBadge: { color: '#38BDF8', fontSize: 10, fontWeight: '700', backgroundColor: 'rgba(56,189,248,0.12)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  skillDesc: { color: '#94A3B8', fontSize: 11, marginTop: 4 },
  ratingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  numBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#131C2D',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numTxt: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },
  ratingLbl: { fontSize: 11, fontWeight: '700' },
  fullBtn: { borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  metaGrid: { flexDirection: 'row', gap: 8, marginTop: 14 },
  metaBox: { flex: 1, backgroundColor: '#0B111C', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  metaLbl: { color: '#38BDF8', fontSize: 10, fontWeight: '600' },
  metaVal: { color: '#FFF', fontSize: 12, fontWeight: '700', marginTop: 3 },
  pyBox: { marginTop: 12, borderRadius: 16, padding: 12, backgroundColor: 'rgba(16,185,129,0.1)', borderWidth: 1, borderColor: 'rgba(16,185,129,0.25)' },
  halfBtn: { flex: 1, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  boostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(16,185,129,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
  },
});
