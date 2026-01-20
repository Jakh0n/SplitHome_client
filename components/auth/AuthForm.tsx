import { ArrowRight } from 'lucide-react'
import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { AuthInput } from './AuthInput'
import { GoogleIcon } from './GoogleIcon'

type AuthMode = 'signin' | 'signup';

interface FormData {
  name: string;
  email: string;
  password: string;
}

interface AuthFormProps {
  mode: AuthMode;
}

export function AuthForm(props: AuthFormProps) {
  const { mode } = props;
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await signIn('credentials', {
        email: formData.email,
        name: formData.name || formData.email.split('@')[0],
        redirect: true,
        callbackUrl: '/dashboard',
      });
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signIn('google', { callbackUrl: '/dashboard' });
    } catch (error) {
      console.error('Google sign in error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-gray-800">
          {mode === 'signin' ? 'Welcome back!' : 'Create your account'}
        </h2>
        <p className="mt-1 text-gray-600">
          {mode === 'signin'
            ? 'Sign in to manage your expenses'
            : 'Start splitting expenses today'}
        </p>
      </div>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-200 bg-white py-3 font-medium text-gray-700 transition-all duration-300 hover:border-gray-300 hover:bg-gray-50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-gray-200" />
        <span className="text-sm text-gray-500">or</span>
        <div className="h-px flex-1 bg-gray-200" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <AuthInput
            id="name"
            label="Full Name"
            type="text"
            placeholder="John Doe"
            value={formData.name}
            onChange={(value) => handleInputChange('name', value)}
            required={mode === 'signup'}
            icon="user"
          />
        )}

        <AuthInput
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={formData.email}
          onChange={(value) => handleInputChange('email', value)}
          required
          icon="mail"
        />

        <AuthInput
          id="password"
          label="Password"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={(value) => handleInputChange('password', value)}
          required
          icon="lock"
          showPasswordToggle
        />

        {/* {mode === 'signin' && (
          <div className="text-right">
            <button
              type="button"
              className="text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
        )} */}

        <button
          type="submit"
          disabled={isLoading}
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100 cursor-pointer "
        >
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <>
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>

      {mode === 'signup' && (
        <p className="mt-6 text-center text-sm text-gray-500">
          By signing up, you agree to our{' '}
          <button
            type="button"
            className="font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Terms
          </button>{' '}
          and{' '}
          <button
            type="button"
            className="font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            Privacy Policy
          </button>
        </p>
      )}
    </>
  );
}

