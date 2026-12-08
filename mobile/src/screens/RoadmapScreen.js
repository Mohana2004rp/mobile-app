import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import { triggerHaptic } from '../utils/mobileHelpers';

export default function RoadmapScreen({ onProgressUpdated, onBadgeEarned }) {
  const { dashboard, theme, hapticsOn } = useApp();
  const insets = useSafeAreaInsets();
  const [topics, setTopics] = useState([]);
  const [progressPct, setProgressPct] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const trackId = dashboard?.activeTrack?.id || 'software-developer';

  const loadRoadmap = async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/roadmap/${trackId}`);
      setTopics(data.topics || []);
      setProgressPct(data.progressPct || 0);
      setCompletedCount(data.completedCount || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, [trackId]);

  const handleToggle = async (topicId) => {
    triggerHaptic('success', hapticsOn);
    const res = await apiRequest(`/roadmap/${topicId}/toggle`, { method: 'POST' });
    if (res.newlyAwardedBadges?.length) onBadgeEarned?.(res.newlyAwardedBadges);
    await loadRoadmap();
    onProgressUpdated?.();
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}
    >
      <Text style={[styles.mono, { color: theme.primary }]}>LEARNING ROADMAP</Text>
      <Text style={styles.title}>{dashboard?.activeTrack?.title || 'Software Developer'}</Text>

      <View style={styles.banner}>
        <View style={styles.rowBetween}>
          <Text style={{ color: '#FFF', fontSize: 12.5, fontWeight: '600' }}>Milestone Completion</Text>
          <Text style={{ color: theme.primary, fontSize: 12.5, fontWeight: '700' }}>
            {completedCount} of {topics.length} ({progressPct}%)
          </Text>
        </View>
        <View style={styles.trackBar}>
          <LinearGradient
            colors={[theme.primary, theme.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{ height: '100%', width: `${progressPct}%`, borderRadius: 99 }}
          />
        </View>
      </View>

      {loading ? (
        <ActivityIndicator color={theme.primary} style={{ marginTop: 40 }} />
      ) : (
        topics.map((topic) => {
          const isOpen = expandedId === topic.id;
          return (
            <View
              key={topic.id}
              style={[
                styles.topicCard,
                topic.completed && { borderColor: 'rgba(16,185,129,0.4)', backgroundColor: '#0D2124' },
              ]}
            >
              <TouchableOpacity
                onPress={() => setExpandedId(isOpen ? null : topic.id)}
                style={styles.rowBetween}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.stepTxt}>
                    STEP 0{topic.step_number} • {topic.estimated_hours}h
                  </Text>
                  <Text style={[styles.topicTitle, topic.completed && { color: '#6EE7B7' }]}>
                    {topic.title}
                  </Text>
                </View>
                <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#94A3B8" />
              </TouchableOpacity>

              <Text style={styles.summary}>{topic.summary}</Text>

              {isOpen && (
                <View style={styles.subWrap}>
                  {(topic.subtopics || []).map((s) => (
                    <View key={s} style={styles.subChip}>
                      <Text style={{ color: '#CBD5E1', fontSize: 11 }}>{s}</Text>
                    </View>
                  ))}
                </View>
              )}

              <TouchableOpacity
                onPress={() => handleToggle(topic.id)}
                style={[
                  styles.completeBtn,
                  topic.completed && { backgroundColor: 'rgba(16,185,129,0.18)', borderColor: 'rgba(16,185,129,0.4)' },
                ]}
              >
                <Ionicons
                  name={topic.completed ? 'checkmark-circle' : 'sparkles-outline'}
                  size={14}
                  color={topic.completed ? '#34D399' : '#FFF'}
                />
                <Text style={{ color: topic.completed ? '#6EE7B7' : '#FFF', fontSize: 11.5, fontWeight: '700' }}>
                  {topic.completed ? 'Completed (+40 XP)' : 'Mark Complete'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 24 },
  mono: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.4 },
  title: { color: '#FFF', fontSize: 23, fontWeight: '700', marginTop: 4 },
  banner: {
    marginTop: 14,
    backgroundColor: '#111927',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  trackBar: { marginTop: 10, height: 10, borderRadius: 99, backgroundColor: '#1C273B', overflow: 'hidden' },
  topicCard: {
    marginTop: 12,
    backgroundColor: '#111927',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
  },
  stepTxt: { color: '#38BDF8', fontSize: 10.5, fontWeight: '700' },
  topicTitle: { color: '#FFF', fontSize: 14.5, fontWeight: '700', marginTop: 3 },
  summary: { color: '#94A3B8', fontSize: 12, marginTop: 6, lineHeight: 17 },
  subWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  subChip: {
    backgroundColor: '#0B111C',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  completeBtn: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
});
