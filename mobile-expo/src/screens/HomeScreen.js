import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Geolocation from '@react-native-community/geolocation';
import { createAlert } from '../store/slices/alertSlice';
import { setCurrentLocation } from '../store/slices/locationSlice';
import { COLORS, ALERT_TYPES } from '../constants/config';

const HomeScreen = () => {
  const [location, setLocation] = useState(null);
  const [alertSent, setAlertSent] = useState(false);
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { loading } = useSelector(state => state.alert);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const loc = { latitude, longitude };
        setLocation(loc);
        dispatch(setCurrentLocation(loc));
      },
      (error) => {
        console.error('Location error:', error);
        Alert.alert('Location Error', 'Unable to get your location');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const handleSOSPress = () => {
    Alert.alert(
      'Send SOS Alert',
      'This will send an emergency alert to responders and your emergency contacts.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Send Alert',
          onPress: sendSOSAlert,
          style: 'destructive',
        },
      ]
    );
  };

  const sendSOSAlert = async () => {
    if (!location) {
      Alert.alert('Error', 'Unable to get your location. Please try again.');
      getCurrentLocation();
      return;
    }

    try {
      await dispatch(createAlert({
        type: ALERT_TYPES.OTHER,
        latitude: location.latitude,
        longitude: location.longitude,
        description: 'Emergency SOS Alert',
        priority: 'critical',
      })).unwrap();

      setAlertSent(true);
      Alert.alert(
        'Alert Sent!',
        'Your emergency alert has been sent successfully. Help is on the way.',
        [{ text: 'OK', onPress: () => setAlertSent(false) }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to send alert. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>ER-SOS</Text>
        <Text style={styles.headerSubtitle}>Emergency Response System</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.userInfo}>
          <Text style={styles.welcomeText}>Welcome, {user?.name}!</Text>
          <Text style={styles.infoText}>
            Press the SOS button below if you need emergency assistance
          </Text>
        </View>

        <View style={styles.sosContainer}>
          <TouchableOpacity
            style={[
              styles.sosButton,
              loading && styles.sosButtonDisabled,
              alertSent && styles.sosButtonSuccess,
            ]}
            onPress={handleSOSPress}
            disabled={loading}
            activeOpacity={0.8}>
            {loading ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : alertSent ? (
              <Text style={styles.sosButtonText}>Alert Sent ✓</Text>
            ) : (
              <>
                <Text style={styles.sosButtonText}>SOS</Text>
                <Text style={styles.sosButtonSubtext}>EMERGENCY</Text>
              </>
            )}
          </TouchableOpacity>

          {location && (
            <Text style={styles.locationText}>
              📍 Location: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
            </Text>
          )}
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoBoxTitle}>What happens when you press SOS?</Text>
          <Text style={styles.infoBoxText}>✓ Emergency services are notified</Text>
          <Text style={styles.infoBoxText}>✓ Your location is shared in real-time</Text>
          <Text style={styles.infoBoxText}>✓ Emergency contacts receive alerts</Text>
          <Text style={styles.infoBoxText}>✓ Nearby responders are dispatched</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: COLORS.primary,
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  userInfo: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  sosContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  sosButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.danger,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  sosButtonDisabled: {
    opacity: 0.6,
  },
  sosButtonSuccess: {
    backgroundColor: COLORS.success,
  },
  sosButtonText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },
  sosButtonSubtext: {
    fontSize: 16,
    color: '#fff',
    marginTop: 5,
    letterSpacing: 2,
  },
  locationText: {
    marginTop: 20,
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoBoxTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    marginBottom: 15,
  },
  infoBoxText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    paddingLeft: 10,
  },
});

export default HomeScreen;
