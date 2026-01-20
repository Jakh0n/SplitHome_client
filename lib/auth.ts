import { apiClient } from '@/services/api'
import type { NextAuthConfig } from 'next-auth'
import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'

export const config: NextAuthConfig = {
  secret: process.env.NEXTAUTH_SECRET,
  trustHost: true,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
    CredentialsProvider({
      name: 'Email',
      credentials: {
        email: { label: 'Email', type: 'email' },
        name: { label: 'Name', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.name || typeof credentials.email !== 'string' || typeof credentials.name !== 'string') {
          return null;
        }

        try {
          const response = await apiClient.login(
            credentials.email,
            credentials.name,
            'email'
          );
          return {
            id: response.user.id,
            email: response.user.email,
            name: response.user.name,
            image: response.user.image,
            token: response.token,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        try {
          // Server-side'da to'g'ridan-to'g'ri API chaqiruv
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
          const response = await fetch(`${apiUrl}/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email: user.email!,
              name: user.name!,
              provider: 'google',
              image: user.image || undefined,
            }),
          });

          if (!response.ok) {
            console.error('Backend login failed:', response.statusText);
            return false;
          }

          const data = await response.json();
          (user as { token?: string }).token = data.token;
          return true;
        } catch (error) {
          console.error('Google login error:', error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user && 'token' in user) {
        token.accessToken = (user as { token?: string }).token;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.accessToken) {
        (session as { accessToken?: string }).accessToken = token.accessToken as string;
        if (typeof window !== 'undefined') {
          localStorage.setItem('auth_token', token.accessToken as string);
        }
      }
      return session;
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
  session: {
    strategy: 'jwt',
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth(config);

