import React from 'react';
import Dashboard from './components/Dashboard';
import { CssBaseline, AppBar, Toolbar, Typography, Container } from '@mui/material';

function App() {
  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">Synexweb Cold Email Dashboard</Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" style={{ marginTop: '20px' }}>
        <Dashboard />
      </Container>
    </>
  );
}

export default App;
