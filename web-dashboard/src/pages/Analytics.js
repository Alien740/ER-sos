import React from 'react';
import { Container, Grid, Paper, Stack, Typography } from '@mui/material';

const Analytics = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" fontWeight={700}>Analytics</Typography>

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Average Response Time</Typography>
              <Typography variant="h4" fontWeight={700}>4m 12s</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Resolved Today</Typography>
              <Typography variant="h4" fontWeight={700}>18</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary">Escalated Incidents</Typography>
              <Typography variant="h4" fontWeight={700}>3</Typography>
            </Paper>
          </Grid>
        </Grid>

        <Paper sx={{ p: 3 }}>
          <Typography color="text.secondary">
            Chart integration hooks are ready; wire to analytics endpoints when backend analytics APIs are added.
          </Typography>
        </Paper>
      </Stack>
    </Container>
  );
};

export default Analytics;
