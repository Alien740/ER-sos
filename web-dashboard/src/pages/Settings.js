import React, { useState } from 'react';
import {
  Button,
  Container,
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  Typography,
  Box
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutAsync } from '../store/slices/authSlice';

const Settings = () => {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Stack spacing={2}>
          <Typography variant="h4" fontWeight={700}>Settings</Typography>

          <FormControlLabel
            control={
              <Switch
                checked={emailNotifications}
                onChange={(event) => setEmailNotifications(event.target.checked)}
              />
            }
            label="Email notifications"
          />

          <FormControlLabel
            control={
              <Switch
                checked={smsNotifications}
                onChange={(event) => setSmsNotifications(event.target.checked)}
              />
            }
            label="SMS notifications"
          />

          <FormControlLabel
            control={
              <Switch
                checked={soundAlerts}
                onChange={(event) => setSoundAlerts(event.target.checked)}
              />
            }
            label="Sound for critical alerts"
          />

          <Button variant="contained">Save Preferences</Button>
          <Box display="flex" justifyContent="flex-end">
            <Button
              color="error"
              variant="outlined"
              onClick={async () => {
                try {
                  // Dispatch server-side logout then navigate to login
                  await dispatch(logoutAsync()).unwrap();
                  navigate('/login');
                } catch (e) {
                  // still navigate and clear client state
                  localStorage.removeItem('authToken');
                  navigate('/login');
                }
              }}
            >
              Logout
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Container>
  );
};

export default Settings;
