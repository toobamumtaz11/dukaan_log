import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const tabs = [
  { id: 'capture', label: 'Capture', icon: require('../assets/home.png') },
  { id: 'ledger', label: 'Ledger', icon: require('../assets/shopping-bag.png') },
];

export default function BottomNavigation({ activeScreen, onChange }) {
  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const active = activeScreen === tab.id;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(tab.id)}
            style={styles.tab}
          >
            <Image
              resizeMode="contain"
              source={tab.icon}
              style={[styles.icon, active && styles.activeIcon]}
            />
            <Text style={[styles.label, active && styles.activeText]}>{tab.label}</Text>
            {active ? <View style={styles.indicator} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 6,
    paddingBottom: 2,
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    minHeight: 56,
    paddingTop: 2,
  },
  icon: {
    height: 22,
    tintColor: colors.muted,
    width: 22,
  },
  activeIcon: {
    tintColor: colors.green,
  },
  label: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  activeText: {
    color: colors.green,
  },
  indicator: {
    backgroundColor: colors.green,
    borderRadius: 2,
    height: 3,
    marginTop: 5,
    width: 34,
  },
});
