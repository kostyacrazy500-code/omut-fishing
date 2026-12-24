'use client';

import { Toaster } from 'sonner';

export function ToastProvider() {
  return (
    <Toaster
      position="bottom-left"
      offset={20}
      mobileOffset={16}
      gap={10}
      toastOptions={{
        style: {
          background: '#07130f',
          color: '#e7ede8',
          border: '1px solid rgba(231,237,232,0.14)',
          borderRadius: '18px',
          padding: '14px 16px',
          fontFamily: 'var(--font-sans)',
          boxShadow: '0 24px 60px -20px rgba(0,0,0,0.6)',
        },
        actionButtonStyle: {
          background: '#ff5a2a',
          color: '#fff',
          borderRadius: '999px',
          fontWeight: 700,
        },
        cancelButtonStyle: {
          background: 'rgba(231,237,232,0.1)',
          color: '#e7ede8',
          borderRadius: '999px',
        },
      }}
    />
  );
}
