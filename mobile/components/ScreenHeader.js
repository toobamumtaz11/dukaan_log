import React from 'react';
import { StyleSheet, Text, View , Image } from 'react-native';
import { colors } from '../theme';

export default function ScreenHeader({ subtitle, rightIcon }) {
  return (
    <View style={styles.container}>
      <Image
        accessibilityLabel="Supermarket"
        resizeMode="contain"
        source={require('../assets/store.png')}
        style={styles.logo}
      />
      <View>
        <Text style={styles.title}>DukaanLog</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <Text style={styles.subtitle}>One simple tool for every small business.</Text>
      </View>
      {rightIcon ? (
        typeof rightIcon === 'string'
          ? <Text style={styles.rightIcon}>{rightIcon}</Text>
          : <Image resizeMode="contain" source={rightIcon} style={styles.rightIconImage} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 18,
  },
  logo: {
    height: 50,
    marginRight: 10,
    width: 48,
    tintColor: colors.green,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 2,
  },
  rightIcon: {
    color: colors.text,
    fontSize: 21,
    marginLeft: 'auto',
    paddingHorizontal: 8,
  },
  rightIconImage: {
    height: 28,
    marginLeft: 'auto',
    width: 28,
  },
});
