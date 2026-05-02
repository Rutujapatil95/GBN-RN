import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  StatusBar,
} from 'react-native';

export default function SplashScreen({ navigation, route }) {
  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Check if there's a reset token from deep link
    const token = route?.params?.token;

    
    Animated.sequence([
      // Fade + Zoom In
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),

      // Small delay
      Animated.delay(500),

      // Fade Out
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start(() => {
    
      if (token) {
        console.log('🔐 Deep link detected with token:', token);
        navigation.replace('ResetPassword', { token });
      } else {
        navigation.replace('Login');
      }
    });
  }, [route?.params?.token]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#2F4F1E" barStyle="light-content" />

      <Animated.View
        style={[
          styles.logoContainer,
          {
            transform: [{ scale: scaleAnim }],
            opacity: opacityAnim,
          },
        ]}
      >
        <Image source={require('../Images/logo.jpeg')} style={styles.logo} />

        <Text style={styles.text}>Grow Business Networks</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B3D2E',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoContainer: {
    alignItems: 'center',
  },

  logo: {
    width: 180,
    height: 100,
    resizeMode: 'contain',
  },

  text: {
    color: '#fff',
    marginTop: 10,
    fontSize: 16,
    letterSpacing: 1,
  },
});
