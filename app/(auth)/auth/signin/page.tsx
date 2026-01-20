'use client';

import { AuthBranding, AuthFormCard } from '@/components/auth'
import { useState } from 'react'

type AuthMode = 'signin' | 'signup';

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('signin');

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="mx-auto flex w-full max-w-7xl">
        <AuthBranding />

        <div className="flex w-full items-center justify-center px-4 py-8 lg:w-1/2 lg:px-8">
          <div className="w-full max-w-md">
            <AuthFormCard mode={mode} onModeChange={setMode} />
          </div>
        </div>
      </div>
    </div>
  );
}
