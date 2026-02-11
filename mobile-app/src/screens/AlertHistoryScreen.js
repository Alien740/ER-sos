import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAlerts } from '../store/slices/alertSlice';
import { COLORS, ALERT_STATUS } from '../constants/config';

const AlertHistoryScreen = () => {
  const dispatch = useDispatch();
  const { alerts, loading } = useSelector(state => state.alert);
  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      await dispatch(fetchAlerts()).unwrap();
    } catch (error) {
      console.error('Error loading alerts:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case ALERT_STATUS.PENDING:
        return '#F39C12';
      case ALERT_STATUS.ACKNOWLEDGED:
        return '#3498DB';
      case ALERT_STATUS.IN_PROGRESS:
        return '#9B59B6';
      case ALERT_STATUS.RESOLVED:
        return '#27AE60';
      case ALERT_STATUS.CANCELLED:
        return '#95A5A6';
      default:
        return '#000';
    }
  };

  const renderAlertItem = ({ item }) => (
    <View style={styles.alertCard}>
      <View style={styles.alertHeader}>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
        <Text style={styles.alertType}>{item.type}</Text>
      </View>

      <Text style={styles.alertDate}>
        {new Date(item.created_at).toLocaleString()}
      </Text>

      {item.description && (
        <Text style={styles.alertDescription}>{item.description}</Text>
      )}

      {item.responder && (
        <Text style={styles.responderText}>
          Responder: {item.responder.name}
        </Text>
      )}

      <Text style={styles.locationText}>
        📍 {item.address || `${item.latitude}, ${item.longitude}`}
      </Text>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={alerts}
        renderItem={renderAlertItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No alerts yet</Text>
            <Text style={styles.emptySubtext}>Your alert history will appear here</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 16,
  },
  alertCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  alertType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.dark,
    textTransform: 'capitalize',
  },
  alertDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  alertDescription: {
    fontSize: 14,
    color: COLORS.dark,
    marginBottom: 8,
  },
  responderText: {
    fontSize: 13,
    color: COLORS.secondary,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 12,
    color: '#888',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    color: COLORS.dark,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
  },
});

export default AlertHistoryScreen;
