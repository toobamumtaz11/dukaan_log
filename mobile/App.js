import React, { useEffect, useState } from 'react';
import { Image, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import BottomNavigation from './components/BottomNavigation';
import CaptureScreen from './screens/CaptureScreen';
import LedgerScreen from './screens/LedgerScreen';
import VerificationScreen from './screens/VerificationScreen';
import { colors } from './theme';

const SPLASH_DURATION_MS = 2800;

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeScreen, setActiveScreen] = useState('capture');
  const [orderToVerify, setOrderToVerify] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, []);

  const openVerification = (order) => {
    setOrderToVerify(order);
    setActiveScreen('verification');
  };

  const handleVerified = () => {
    setOrderToVerify(null);
    setActiveScreen('capture');
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={[styles.safeArea, showSplash && styles.splashBackground]}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <StatusBar
          barStyle={showSplash ? 'light-content' : 'dark-content'}
          backgroundColor={showSplash ? colors.green : colors.background}
        />
        {showSplash ? (
          <View style={styles.splashContent}>
            <Image
              accessibilityLabel="DukaanLog"
              resizeMode="contain"
              source={require('./assets/dukaanlog-splash.png')}
              style={styles.splashImage}
            />
          </View>
        ) : (
          <>
            <View style={styles.content}>
              {activeScreen === 'verification' && orderToVerify ? (
                <VerificationScreen
                  order={orderToVerify}
                  onCancel={() => {
                    setOrderToVerify(null);
                    setActiveScreen('capture');
                  }}
                  onVerified={handleVerified}
                />
              ) : activeScreen === 'capture' ? (
                <CaptureScreen onOrderParsed={openVerification} />
              ) : (
                <LedgerScreen />
              )}
            </View>
            {activeScreen === 'verification' ? null : (
              <BottomNavigation activeScreen={activeScreen} onChange={setActiveScreen} />
            )}
          </>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  splashBackground: {
    backgroundColor: colors.green,
  },
  splashContent: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  splashImage: {
    height: 360,
    width: '100%',
  },
  content: {
    flex: 1,
  },
});
