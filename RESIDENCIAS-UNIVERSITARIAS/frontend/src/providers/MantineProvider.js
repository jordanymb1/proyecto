// src/providers/MantineProvider.js
import React from 'react';
import { MantineProvider, createTheme } from '@mantine/core';
import { Notifications } from '@mantine/notifications';

// Tema personalizado basado en tus variables CSS
const theme = createTheme({
  primaryColor: 'blue',
  colors: {
    blue: [
      '#f0f4ff', // primary-50
      '#e0e9ff', // primary-100
      '#c7d6fe', // primary-200
      '#a5b8fc', // primary-300
      '#8b94f8', // primary-400
      '#6366f1', // primary-500
      '#4f46e5', // primary-600
      '#4338ca', // primary-700
      '#3730a3', // primary-800
      '#312e81', // primary-900
    ],
    pink: [
      '#fdf2f8', // secondary-50
      '#fce7f3', // secondary-100
      '#fbcfe8', // secondary-200
      '#f9a8d4', // secondary-300
      '#f472b6', // secondary-400
      '#ec4899', // secondary-500
      '#db2777', // secondary-600
      '#be185d', // secondary-700
      '#9d174d', // secondary-800
      '#831843', // secondary-900
    ],
  },
  fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Oxygen, Ubuntu, Cantarell, Fira Sans, Droid Sans, Helvetica Neue, sans-serif',
  headings: {
    fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Oxygen, Ubuntu, Cantarell, Fira Sans, Droid Sans, Helvetica Neue, sans-serif',
  },
  radius: {
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
  },
  shadows: {
    xs: '0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24)',
    sm: '0 3px 6px rgba(0, 0, 0, 0.16), 0 3px 6px rgba(0, 0, 0, 0.23)',
    md: '0 10px 20px rgba(0, 0, 0, 0.19), 0 6px 6px rgba(0, 0, 0, 0.23)',
    lg: '0 14px 28px rgba(0, 0, 0, 0.25), 0 10px 10px rgba(0, 0, 0, 0.22)',
    xl: '0 19px 38px rgba(0, 0, 0, 0.30), 0 15px 12px rgba(0, 0, 0, 0.22)',
  },
});

export const CustomMantineProvider = ({ children }) => {
  return (
    <MantineProvider theme={theme}>
      <Notifications position="top-right" />
      {children}
    </MantineProvider>
  );
};

export default CustomMantineProvider;
