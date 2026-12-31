import { AuthShell, RegisterFormClient } from '@rescue-frontend/modules';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: '註冊 - 救災資訊平台',
  description: '註冊救災資訊平台帳號',
};

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <AuthShell>
        <RegisterFormClient defaultCallbackUrl="/" />
      </AuthShell>
    </Suspense>
  );
}
