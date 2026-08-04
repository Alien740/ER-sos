import React, { useEffect, useState } from 'react';
import {
  Alert,
  Container,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  TextField,
  Button,
  Box,
  MenuItem,
  Select,
  InputLabel,
  FormControl
} from '@mui/material';
import { userAPI } from '../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'responder', phone: '' });
  const [busy, setBusy] = useState(false);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getUsers();
      setUsers(response.data?.users || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Unable to load users');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await userAPI.createUser(form);
      setForm({ name: '', email: '', password: '', role: 'responder', phone: '' });
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={700}>User Management</Typography>
        {error && <Alert severity="warning">{error}</Alert>}

        <Paper sx={{ p: 2, mb: 2 }} component="form" onSubmit={handleCreate}>
          <Typography variant="h6" sx={{ mb: 1 }}>Create User</Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField label="Name" value={form.name} onChange={handleChange('name')} required />
            <TextField label="Email" value={form.email} onChange={handleChange('email')} required type="email" />
            <TextField label="Password" value={form.password} onChange={handleChange('password')} required type="password" />
            <TextField label="Phone" value={form.phone} onChange={handleChange('phone')} />
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel id="role-label">Role</InputLabel>
              <Select labelId="role-label" label="Role" value={form.role} onChange={handleChange('role')}>
                <MenuItem value="user">User</MenuItem>
                <MenuItem value="responder">Responder</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Button type="submit" variant="contained" disabled={busy}>Create</Button>
            </Box>
          </Box>
        </Paper>

        <Paper sx={{ p: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3}>No users available.</TableCell>
                </TableRow>
              )}
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.role}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </Stack>
    </Container>
  );
};

export default UserManagement;
