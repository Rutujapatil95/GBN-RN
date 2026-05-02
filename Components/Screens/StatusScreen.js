import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Alert,
  Animated,
  ScrollView,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '@env';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';

const API_URL = BASE_URL || 'http://192.168.1.8:5001/api/';

export default function StatusScreen({ navigation }) {
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const spinValue = new Animated.Value(0);

  useEffect(() => {
    loadStatus();
    startSpinAnimation();
  }, []);

  const startSpinAnimation = () => {
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: true,
      }),
    ).start();
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // ✅ FIXED FUNCTION
  const loadStatus = async () => {
    try {
      setLoading(true);

      const userId = await AsyncStorage.getItem('userId');

      console.log('UserId:', userId);

      // ❌ FIX: prevent null error
      if (!userId || userId === 'null' || userId === 'undefined') {
        Alert.alert('Session Expired', 'Please login again');
        navigation.navigate('Login');
        return;
      }

      const endpoint = `${API_URL}admin/user-status?id=${userId}`;

      console.log('API:', endpoint);

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      console.log('Response:', data);

      if (!response.ok) {
        Alert.alert('Error', data.message || 'Failed to load status');
        return;
      }

      if (data.success && data.data) {
        const status = String(data.data.status || '')
          .trim()
          .toLowerCase();
        console.log(
          'Refreshed status raw:',
          data.data.status,
          'normalized:',
          status,
        );
        setStatusData({ ...data.data, status });
        await AsyncStorage.setItem('userStatus', status);

        if (status === 'approved') {
          console.log('Status is approved, navigating to Generate');
          Alert.alert(
            'Approved',
            'Your account is approved. Redirecting to Generate.',
          );
          navigation.replace('Generate');
          return;
        }
      } else {
        Alert.alert('Error', data.message || 'Failed to load status');
      }
    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // 🔄 LOADING UI
  if (loading) {
    return (
      <View style={styles.container}>
        <Animated.View style={{ transform: [{ rotate: spin }] }}>
          <MaterialIcon name="loading" size={60} color="#2F4F1E" />
        </Animated.View>
        <Text style={styles.loadingText}>Checking your status...</Text>
      </View>
    );
  }

  // ❌ ERROR UI
  if (!statusData) {
    return (
      <View style={styles.container}>
        <MaterialIcon name="alert-circle" size={60} color="red" />
        <Text style={{ marginTop: 10 }}>Unable to load status</Text>

        <TouchableOpacity style={styles.retryButton} onPress={loadStatus}>
          <Text style={{ color: '#fff' }}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <StatusBar barStyle="light-content" backgroundColor="#2F4F1E" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Account Status</Text>
          <Text style={styles.headerSubtitle}>
            Check your approval and refresh anytime
          </Text>
        </View>

        <TouchableOpacity style={styles.refreshIcon} onPress={loadStatus}>
          <Icon name="refresh" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeText}>
            {statusData.status?.toUpperCase()}
          </Text>
        </View>

        <View style={styles.iconBox}>
          {statusData.status === 'pending' && (
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <MaterialIcon name="clock-outline" size={70} color="#FFA000" />
            </Animated.View>
          )}

          {statusData.status === 'approved' && (
            <MaterialIcon name="check-circle" size={70} color="#27AE60" />
          )}

          {statusData.status === 'rejected' && (
            <MaterialIcon name="close-circle" size={70} color="#E74C3C" />
          )}
        </View>

        <Text style={styles.statusText}>
          {statusData.status === 'pending' && 'Your account is under review'}
          {statusData.status === 'approved' &&
            'Your account has been approved!'}
          {statusData.status === 'rejected' && 'Your application was rejected'}
        </Text>

        <Text style={styles.info}>
          {statusData.status === 'pending' &&
            'Hang tight — our team is reviewing your submission. Refresh to check for updates.'}
          {statusData.status === 'approved' &&
            'Great news! You can now continue to the dashboard and enjoy full access.'}
          {statusData.status === 'rejected' &&
            'We are sorry. Please contact support if you believe this is a mistake.'}
        </Text>

        <View style={styles.detailRow}>

          <Text style={styles.detailText}>
            {statusData.name || 'Registered user'}
          </Text>
        </View>
        <View style={styles.detailRow}>
        
          <Text style={styles.detailText}>
            {statusData.email || 'No email available'}
          </Text>
        </View>

        <TouchableOpacity style={styles.refreshButton} onPress={loadStatus}>
          <Icon name="refresh-circle-outline" size={20} color="#fff" />
          <Text style={styles.refreshText}>Refresh Status</Text>
        </TouchableOpacity>

        {statusData.status === 'approved' && (
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => Linking.openURL('http://192.168.1.9:5000')}
          >
            <Text style={styles.btnText}>Open Dashboard</Text>
          </TouchableOpacity>
        )}

        {statusData.status === 'rejected' && (
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => Linking.openURL('mailto:support@example.com')}
          >
            <Text style={styles.secondaryText}>Contact Support</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.navigate('Login')}
        >
          <Text style={styles.backText}>Back to Login</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EDF2F7' },

  scrollContent: {
    paddingBottom: 40,
  },

  header: {
    backgroundColor: '#2F4F1E',
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 50,
  },

  headerTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },

  headerSubtitle: {
    color: '#D1DBD6',
    fontSize: 14,
    maxWidth: '80%',
  },

  refreshIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    marginTop: 20,
    textAlign: 'center',
    color: '#4A5568',
    fontSize: 16,
  },

  card: {
    marginHorizontal: 16,
    marginTop: 20,
    padding: 24,
    backgroundColor: '#fff',
    borderRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },

  badgeContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: '#E2F0E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },

  badgeText: {
    color: '#2F4F1E',
    fontWeight: '700',
    fontSize: 12,
  },

  iconBox: {
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statusText: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
    color: '#1F2937',
  },

  info: {
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 15,
    color: '#4A5568',
    lineHeight: 22,
  },

  detailRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 12,
  },

  detailText: {
    marginLeft: 10,
    color: '#2D3748',
    fontSize: 15,
  },

  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2F4F1E',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    width: '100%',
    marginBottom: 14,
  },

  refreshText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },

  primaryButton: {
    backgroundColor: '#2F4F1E',
    padding: 14,
    borderRadius: 14,
    marginTop: 10,
  },

  secondaryButton: {
    backgroundColor: '#E5E7EB',
    padding: 14,
    borderRadius: 14,
    marginTop: 10,
    alignItems: 'center',
  },

  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },

  secondaryText: {
    color: '#1F2937',
    fontSize: 16,
    fontWeight: '700',
  },

  backBtn: {
    marginTop: 14,
    alignItems: 'center',
  },

  backText: {
    color: '#2F4F1E',
    fontWeight: '700',
  },

  retryButton: {
    marginTop: 20,
    backgroundColor: '#F6AD55',
    padding: 12,
    borderRadius: 12,
  },
});
