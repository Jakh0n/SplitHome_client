import { AuthForm } from './AuthForm'
import { AuthLogo } from './AuthLogo'
import { AuthTabs } from './AuthTabs'

type AuthMode = 'signin' | 'signup';

interface AuthFormCardProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
}

export function AuthFormCard(props: AuthFormCardProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-2xl shadow-gray-200/50">
      <div className="mb-6 flex items-center justify-center gap-2 lg:hidden">
        <AuthLogo size="sm" />
      </div>

      <AuthTabs mode={props.mode} onModeChange={props.onModeChange} />

      <AuthForm mode={props.mode} />
    </div>
  );
}

