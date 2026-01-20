import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';

interface AuthInputProps {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'password';
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  icon?: 'user' | 'mail' | 'lock';
  showPasswordToggle?: boolean;
}

export function AuthInput(props: AuthInputProps) {
  const {
    id,
    label,
    type = 'text',
    placeholder,
    value,
    onChange,
    required = false,
    icon,
    showPasswordToggle = false,
  } = props;

  const [showPassword, setShowPassword] = useState(false);

  const iconMap = {
    user: User,
    mail: Mail,
    lock: Lock,
  };

  const IconComponent = icon ? iconMap[icon] : null;
  const inputType =
    type === 'password' && showPasswordToggle
      ? showPassword
        ? 'text'
        : 'password'
      : type;

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <div className="relative">
        {IconComponent && (
          <IconComponent className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        )}
        <input
          id={id}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          className={`w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pr-4 text-gray-800 placeholder-gray-400 transition-all duration-300 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
            IconComponent ? 'pl-12' : 'pl-4'
          } ${showPasswordToggle ? 'pr-12' : ''}`}
        />
        {showPasswordToggle && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600"
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

