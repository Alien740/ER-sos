import React from 'react';
import { Alert, Container, Paper, Stack, Typography } from '@mui/material';

const MapView = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={700}>Map View</Typography>
        <Alert severity="info">
          Google Maps integration will be enabled once the API key is configured in the dashboard environment.
        </Alert>
        <Paper sx={{ minHeight: 420, p: 3 }}>
          <Typography color="text.secondary">
            Real-time responder and incident map placeholder.
          </Typography>
        </Paper>
      </Stack>
    </Container>
  );
};

export default MapView;
