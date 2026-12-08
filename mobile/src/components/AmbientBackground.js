import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useApp } from '../context/AppContext';

export default function AmbientBackground() {
  const { theme, animationsOn } = useApp();
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animationsOn) {
      floatAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 5000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 5000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [animationsOn, floatAnim]);

  const topTranslateY = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 14] });
  const topScale = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });
  const bottomTranslateY = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View
        style={[
          styles.blobTop,
          {
            backgroundColor: theme.blobTop,
            transform: [{ translateY: topTranslateY }, { scale: topScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.blobBottom,
          {
            backgroundColor: theme.blobBottom,
            transform: [{ translateY: bottomTranslateY }, { scale: topScale }],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blobTop: {
    position: 'absolute',
    top: -95,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  blobBottom: {
    position: 'absolute',
    bottom: -115,
    left: -95,
    width: 320,
    height: 320,
    borderRadius: 160,
  },
});
