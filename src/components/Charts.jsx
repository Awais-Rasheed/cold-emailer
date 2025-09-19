import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Typography, Card, CardContent } from '@mui/material';

const COLORS = ['#4caf50', '#f44336', '#2196f3'];

export function PieStats({ data }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>Email Status Distribution</Typography>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" outerRadius={80} label>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function LineStats({ data }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>Email Trends (Last 7 days)</Typography>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="sent" stroke="#8884d8" />
            <Line type="monotone" dataKey="opens" stroke="#4caf50" />
            <Line type="monotone" dataKey="clicks" stroke="#f44336" />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
