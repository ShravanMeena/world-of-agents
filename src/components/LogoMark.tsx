import React from 'react';
import { View } from 'react-native';

export default function LogoMark({ size = 120, color = '#ff9800' }: { size?: number; color?: string }) {
  const dot = Math.max(6, Math.round(size * 0.07));
  const ring = Math.round(size * 0.72);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: ring,
          height: ring,
          borderRadius: ring / 2,
          backgroundColor: color + '22',
          position: 'absolute',
        }}
      />
      <View
        style={{
          width: size * 0.52,
          height: size * 0.52,
          borderRadius: (size * 0.52) / 2,
          backgroundColor: color,
        }}
      />
      <View style={{ position: 'absolute', right: 6, top: 6, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color }} />
      <View style={{ position: 'absolute', left: 10, bottom: 12, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color }} />
    </View>
  );
}
