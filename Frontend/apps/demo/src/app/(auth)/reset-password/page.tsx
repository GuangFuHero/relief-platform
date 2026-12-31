import { AuthShell, ResetPasswordFormClient } from '@rescue-frontend/modules';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: '重設密碼 - 救災資訊平台',
  description: '使用驗證碼重設救災資訊平台帳號密碼',
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <AuthShell>
        <ResetPasswordFormClient />
      </AuthShell>
    </Suspense>
  );
}
