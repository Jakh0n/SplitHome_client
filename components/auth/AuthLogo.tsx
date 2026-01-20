import { Home } from 'lucide-react';

interface AuthLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function AuthLogo(props: AuthLogoProps) {
  const { size = 'md', showText = true } = props;

  const sizeClasses = {
    sm: {
      container: 'h-10 w-10 rounded-xl',
      icon: 'h-5 w-5',
      text: 'text-xl',
    },
    md: {
      container: 'h-14 w-14 rounded-2xl',
      icon: 'h-7 w-7',
      text: 'text-3xl',
    },
    lg: {
      container: 'h-16 w-16 rounded-2xl',
      icon: 'h-8 w-8',
      text: 'text-4xl',
    },
  };

  const classes = sizeClasses[size];

  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex ${classes.container} items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-200`}
      >
        <Home className={`${classes.icon} text-white`} />
      </div>
      {showText && (
        <span
          className={`${classes.text} bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text font-bold text-transparent`}
        >
          SplitHome
        </span>
      )}
    </div>
  );
}

