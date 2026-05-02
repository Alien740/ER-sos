import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Container,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { alertAPI } from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const IncidentDetails = () => {
  const { id } = useParams();
  const [alertData, setAlertData] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadAlert = async () => {
      try {
        const response = await alertAPI.getAlertById(id);
        const loadedAlert = response.data?.alert;
        setAlertData(loadedAlert || null);
        setStatus(loadedAlert?.status || 'pending');
      } catch (apiError) {
        setError(apiError.response?.data?.message || 'Unable to load incident details');
      }
    };

    loadAlert();

    const socket = connectSocket();
    const onAlertUpdated = (payload) => {
      if (String(payload?.alertId) === String(id)) {
        loadAlert();
      }
    };

    socket.on('alert:updated', onAlertUpdated);

    return () => {
      socket.off('alert:updated', onAlertUpdated);
      disconnectSocket();
    };
  }, [id]);

  const handleUpdateStatus = async () => {
    try {
      await alertAPI.updateAlertStatus(id, status);
      const response = await alertAPI.getAlertById(id);
      setAlertData(response.data?.alert || null);
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Status update failed');
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={700}>Incident #{id}</Typography>

        {error && <Alert severity="error">{error}</Alert>}

        {!alertData && <Alert severity="info">Loading incident details...</Alert>}

        {alertData && (
          <Paper sx={{ p: 3 }}>
            <Stack spacing={2}>
              <Typography><strong>Type:</strong> {alertData.type}</Typography>
              <Typography><strong>Priority:</strong> {alertData.priority}</Typography>
              <Typography><strong>Status:</strong> {alertData.status}</Typography>
              <Typography><strong>Address:</strong> {alertData.address || `${alertData.latitude}, ${alertData.longitude}`}</Typography>
              <Typography><strong>Description:</strong> {alertData.description || 'No description'}</Typography>

              <Stack direction="row" spacing={2} alignItems="center">
                <TextField
                  select
                  label="Update Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  sx={{ minWidth: 220 }}
                >
                  <MenuItem value="pending">pending</MenuItem>
                  <MenuItem value="acknowledged">acknowledged</MenuItem>
                  <MenuItem value="in_progress">in_progress</MenuItem>
                  <MenuItem value="resolved">resolved</MenuItem>
                  <MenuItem value="cancelled">cancelled</MenuItem>
                </TextField>
                <Button variant="contained" onClick={handleUpdateStatus}>Save</Button>
              </Stack>
            </Stack>
          </Paper>
        )}
      </Stack>
    </Container>
  );
};

export default IncidentDetails;
