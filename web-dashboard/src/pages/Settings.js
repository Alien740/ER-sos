import React, { useState } from 'react';
import {
  Button,
  Container,
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  Typography
} from '@mui/material';

const Settings = () => {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);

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
        </Stack>
      </Paper>
    </Container>
  );
};

export default Settings;
