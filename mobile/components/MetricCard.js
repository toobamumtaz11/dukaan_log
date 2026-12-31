import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

export default function MetricCard({ label, value, icon, tone = 'green' }) {
  const palette = tone === 'amber'
    ? { background: colors.amberLight, foreground: colors.amber }
    : tone === 'blue'
      ? { background: colors.blueLight, foreground: colors.blue }
      : { background: colors.greenLight, foreground: colors.green };
  const iconSource = {
    '↗': require('../assets/trend.png'),
    '◷': require('../assets/wall-clock.png'),
    '▤': require('../assets/shopping-bag.png'),
  }[icon];

  return (
    <View style={[styles.card, { backgroundColor: palette.background }]}>
      <View style={styles.labelRow}>
        {iconSource ? (
          <Image
            resizeMode="contain"
            source={iconSource}
            style={[styles.icon, { tintColor: palette.foreground }]}
          />
        ) : null}
        <Text style={styles.label}>{label}</Text>
      </View>
      <Text style={[styles.value, { color: palette.foreground }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    flex: 1,
    minHeight: 84,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderColor: colors.border,
    borderWidth: 1,
  },
  labelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 6,
  },
  icon: {
    height: 18,
    marginRight: 6,
    width: 18,
  },
  label: {
    color: colors.text,
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  value: {
    fontSize: 21,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
