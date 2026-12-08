import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import { triggerHaptic } from '../utils/mobileHelpers';

export default function CareersScreen({ onTrackActivated, onOpenDetails }) {
  const { theme, hapticsOn } = useApp();
  const insets = useSafeAreaInsets();
  const [tracks, setTracks] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadTracks = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/careers');
      setTracks(data.tracks || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracks();
  }, []);

  const handleActivate = async (trackId) => {
    triggerHaptic('success', hapticsOn);
    await apiRequest('/careers/active', { method: 'POST', body: JSON.stringify({ trackId }) });
    await loadTracks();
    onTrackActivated?.();
  };

  const handleEnroll = async (trackId) => {
    try {
      triggerHaptic('light', hapticsOn);
      await apiRequest('/careers/enroll', { method: 'POST', body: JSON.stringify({ trackId }) });
      await loadTracks();
      onTrackActivated?.();
    } catch (err) {
      Alert.alert('Notice', err.message);
    }
  };

  const filtered = tracks.filter((t) => {
    const mQ =
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.overview.toLowerCase().includes(query.toLowerCase());
    const mF = filter === 'all' || t.enrolled;
    return mQ && mF;
  });

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}
    >
      <Text style={[styles.mono, { color: theme.primary }]}>CAREER EXPLORER</Text>
      <Text style={styles.title}>Career Paths</Text>
      <Text style={styles.sub}>Enroll in multiple tech tracks and switch your active path anytime.</Text>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={16} color="#94A3B8" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search Software, Cyber, Data, AI..."
          placeholderTextColor="#64748B"
          style={styles.searchInput}
        />
      </View>

      <View style={styles.filterRow}>
        {[
          { id: 'all', label: `All Tracks (${tracks.length})` },
          { id: 'enrolled', label: `My Tracks (${tracks.filter((t) => t.enrolled).length})` },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setFilter(tab.id)}
            style={[
              styles.filterPill,
              filter === tab.id && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}
          >
            <Text style={[styles.filterTxt, filter === tab.id && { color: '#FFF' }]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        filtered.map((t) => (
          <View
            key={t.id}
            style={[
              styles.card,
              t.is_active && { borderColor: 'rgba(16,185,129,0.45)', backgroundColor: '#0D2125' },
            ]}
          >
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.cardTitle}>{t.title}</Text>
                  {t.is_active && <Text style={styles.activeBadge}>ACTIVE</Text>}
                </View>
                <Text style={styles.meta}>
                  {t.avg_salary} • Demand: {t.demand_level}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: theme.primary, fontSize: 15, fontWeight: '700' }}>
                  {t.readiness_pct}%
                </Text>
                <Text style={{ color: '#94A3B8', fontSize: 10 }}>Ready</Text>
              </View>
            </View>

            <Text style={styles.overview}>{t.overview}</Text>

            <View style={styles.cardFooter}>
              <Text style={styles.meta}>
                {t.topics_completed}/{t.topics_total} topics • {t.completed_skills}/12 skills
              </Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <TouchableOpacity onPress={() => onOpenDetails(t)} style={styles.smallBtn}>
                  <Text style={styles.smallTxt}>Info</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleEnroll(t.id)} style={styles.smallBtn}>
                  <Text style={[styles.smallTxt, t.enrolled && { color: '#34D399' }]}>
                    {t.enrolled ? 'Enrolled' : 'Enroll'}
                  </Text>
                </TouchableOpacity>
                {!t.is_active && (
                  <TouchableOpacity
                    onPress={() => handleActivate(t.id)}
                    style={[styles.smallBtn, { backgroundColor: theme.primary, borderColor: theme.primary }]}
                  >
                    <Text style={[styles.smallTxt, { color: '#FFF' }]}>Set Active</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 24 },
  mono: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.4 },
  title: { color: '#FFF', fontSize: 24, fontWeight: '700', marginTop: 4 },
  sub: { color: '#94A3B8', fontSize: 12, marginTop: 4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#111927',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 14,
  },
  searchInput: { flex: 1, color: '#FFF', fontSize: 12.5 },
  filterRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: '#111927',
  },
  filterTxt: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  card: {
    marginTop: 12,
    backgroundColor: '#111927',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  cardTitle: { color: '#FFF', fontSize: 14.5, fontWeight: '700' },
  activeBadge: {
    color: '#6EE7B7',
    backgroundColor: 'rgba(16,185,129,0.2)',
    fontSize: 9.5,
    fontWeight: '700',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  meta: { color: '#94A3B8', fontSize: 11, marginTop: 3 },
  overview: { color: '#CBD5E1', fontSize: 12, lineHeight: 18, marginTop: 10 },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    marginTop: 12,
    paddingTop: 10,
    flexWrap: 'wrap',
    gap: 8,
  },
  smallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  smallTxt: { color: '#CBD5E1', fontSize: 11, fontWeight: '600' },
});
