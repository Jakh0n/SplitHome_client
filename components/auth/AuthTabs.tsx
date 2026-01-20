type AuthMode = 'signin' | 'signup';

interface AuthTabsProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
}

export function AuthTabs(props: AuthTabsProps) {
  return (
    <div className="mb-6 flex rounded-xl bg-gray-100 p-1">
      <button
        type="button"
        onClick={() => props.onModeChange('signin')}
        className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all duration-300 cursor-pointer ${
          props.mode === 'signin'
            ? 'bg-white text-indigo-600 shadow-sm'
            : 'text-gray-600 hover:text-gray-800'
        }`}
      >
        Sign In
      </button>
      <button
        type="button"
        onClick={() => props.onModeChange('signup')}
        className={`flex-1 rounded-lg py-2.5 text-sm font-medium transition-all duration-300 cursor-pointer ${
          props.mode === 'signup' 
            ? 'bg-white text-indigo-600 shadow-sm'
            : 'text-gray-600 hover:text-gray-800'
        }`}
      >
        Sign Up
      </button>
    </div>
  );
}

