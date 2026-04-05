import React, { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Chip,
  Container,
  Grid,
  Link,
  Paper,
  Stack,
  Typography
} from '@mui/material';
import { alertAPI } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const statusColor = {
  pending: 'warning',
  acknowledged: 'info',
  in_progress: 'primary',
  resolved: 'success',
  cancelled: 'default'
};

const Dashboard = () => {
  const [alerts, setAlerts] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadAlerts = async () => {
      try {
        const response = await alertAPI.getActiveAlerts();
        setAlerts(response.data?.alerts || []);
      } catch (apiError) {
        setError(apiError.response?.data?.message || 'Unable to load active alerts');
      }
    };

    loadAlerts();

    const socket = connectSocket();
    const refreshAlerts = () => {
      loadAlerts();
    };

    socket.on('alert:created', refreshAlerts);
    socket.on('alert:updated', refreshAlerts);

    return () => {
      socket.off('alert:created', refreshAlerts);
      socket.off('alert:updated', refreshAlerts);
      disconnectSocket();
    };
  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" fontWeight={700}>
          Active Incidents Dashboard
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6">Active Alerts</Typography>
              <Typography variant="h3" fontWeight={700}>{alerts.length}</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6">Critical Alerts</Typography>
              <Typography variant="h3" fontWeight={700}>
                {alerts.filter((item) => item.priority === 'critical').length}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6">Pending Alerts</Typography>
              <Typography variant="h3" fontWeight={700}>
                {alerts.filter((item) => item.status === 'pending').length}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Incident Queue
          </Typography>

          <Stack spacing={1.5}>
            {alerts.length === 0 && (
              <Typography color="text.secondary">No active alerts right now.</Typography>
            )}

            {alerts.map((item) => (
              <Box key={item.id} sx={{ p: 1.5, border: '1px solid #EAEAEA', borderRadius: 1 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                  <Box>
                    <Typography fontWeight={600}>
                      Alert #{item.id} - {item.type}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.address || `${item.latitude}, ${item.longitude}`}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      label={item.status}
                      color={statusColor[item.status] || 'default'}
                      size="small"
                    />
                    <Link component={RouterLink} to={`/incidents/${item.id}`} underline="hover">
                      Open
                    </Link>
                  </Stack>
                </Stack>
              </Box>
            ))}
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
};

export default Dashboard;
