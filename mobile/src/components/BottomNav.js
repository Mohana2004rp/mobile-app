import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { triggerHaptic } from '../utils/mobileHelpers';

const TABS = [
  { id: 'home', label: 'Home', icon: 'home', iconOutline: 'home-outline' },
  { id: 'careers', label: 'Careers', icon: 'compass', iconOutline: 'compass-outline' },
  { id: 'roadmap', label: 'Roadmap', icon: 'map', iconOutline: 'map-outline' },
  { id: 'progress', label: 'Progress', icon: 'bar-chart', iconOutline: 'bar-chart-outline' },
  { id: 'profile', label: 'Profile', icon: 'person-circle', iconOutline: 'person-circle-outline' },
];

export default function BottomNav({ activeTab, onChange }) {
  const { theme, hapticsOn } = useApp();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(8, insets.bottom) }]}>
      {TABS.map((t) => {
        const active = activeTab === t.id;
        return (
          <TouchableOpacity
            key={t.id}
            activeOpacity={0.75}
            onPress={() => {
              triggerHaptic('light', hapticsOn);
              onChange(t.id);
            }}
            style={styles.tab}
          >
            {active && <View style={[styles.indicator, { backgroundColor: theme.primary }]} />}
            <Ionicons
              name={active ? t.icon : t.iconOutline}
              size={20}
              color={active ? theme.primary : '#94A3B8'}
            />
            <Text style={[styles.label, { color: active ? theme.primary : '#94A3B8' }]}>
              {t.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(11, 17, 30, 0.96)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
    paddingTop: 8,
    paddingHorizontal: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: -8,
    width: 30,
    height: 2.5,
    borderRadius: 2,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
  },
});
