import { AuthShell, ForgotPasswordFormClient } from '@rescue-frontend/modules';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: '忘記密碼 - 救災資訊平台',
  description: '重新取得救災資訊平台帳號的重設驗證碼',
};

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={null}>
      <AuthShell>
        <ForgotPasswordFormClient />
      </AuthShell>
    </Suspense>
  );
}
