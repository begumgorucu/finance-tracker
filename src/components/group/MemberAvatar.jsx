import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const sizeMap = {
  sm: { container: 28, font: 14 },
  md: { container: 40, font: 20 },
  lg: { container: 56, font: 28 },
};

export default function MemberAvatar({ emoji, size = 'md', style }) {
  const dim = sizeMap[size] || sizeMap.md;

  return (
    <View
      style={[
        styles.container,
        { width: dim.container, height: dim.container, borderRadius: dim.container / 2 },
        style,
      ]}
    >
      <Text style={{ fontSize: dim.font }}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(0,0,0,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
