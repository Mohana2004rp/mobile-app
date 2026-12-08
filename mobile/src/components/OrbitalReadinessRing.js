import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useApp } from '../context/AppContext';

export default function OrbitalReadinessRing({ percentage = 0, size = 132 }) {
  const { theme, animationsOn } = useApp();
  const spinAnim = useRef(new Animated.Value(0)).current;
  const [displayPct, setDisplayPct] = useState(0);

  useEffect(() => {
    if (!animationsOn) {
      spinAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 14000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [animationsOn, spinAnim]);

  useEffect(() => {
    const target = Math.max(0, Math.min(100, Math.round(percentage)));
    const start = displayPct;
    if (start === target) return;
    let raf;
    const t0 = Date.now();
    const duration = 600;
    const step = () => {
      const p = Math.min(1, (Date.now() - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayPct(Math.round(start + (target - start) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [percentage]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const outerRadius = 60;
  const innerRadius = 43;
  const circumference = 2 * Math.PI * innerRadius;
  const strokeDashoffset = circumference - (displayPct / 100) * circumference;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: spin }] }]}>
        <Svg viewBox="0 0 140 140" width={size} height={size}>
          <Circle
            cx="70"
            cy="70"
            r={outerRadius}
            fill="none"
            stroke={theme.primary}
            strokeOpacity={0.5}
            strokeWidth={1.8}
            strokeDasharray="5 6"
          />
          <Circle cx="70" cy="10" r="4.8" fill={theme.primary} />
          <Circle cx="127" cy="52" r="4.2" fill={theme.secondary} />
          <Circle cx="16" cy="96" r="4.2" fill="#34D399" />
        </Svg>
      </Animated.View>

      <Svg
        viewBox="0 0 140 140"
        width={size}
        height={size}
        style={{ transform: [{ rotate: '-90deg' }] }}
      >
        <Defs>
          <LinearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={theme.primary} />
            <Stop offset="100%" stopColor={theme.secondary} />
          </LinearGradient>
        </Defs>
        <Circle cx="70" cy="70" r={innerRadius} fill="none" stroke="#1C283B" strokeWidth={9} />
        {displayPct > 0 && (
          <Circle
            cx="70"
            cy="70"
            r={innerRadius}
            fill="none"
            stroke="url(#ringGrad)"
            strokeWidth={9}
            strokeLinecap="round"
            strokeDasharray={`${circumference}`}
            strokeDashoffset={strokeDashoffset}
          />
        )}
      </Svg>

      <View style={styles.center}>
        <Text style={styles.pct}>{displayPct}%</Text>
        <Text style={styles.label}>Readiness</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pct: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  label: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 2,
  },
});
