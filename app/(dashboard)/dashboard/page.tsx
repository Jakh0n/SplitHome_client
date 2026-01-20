'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import type { Home } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [homes, setHomes] = useState<Home[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    if (status === 'authenticated' && session) {
      // Token'ni localStorage'ga yozish (agar bo'lmasa)
      const sessionToken = (session as any)?.accessToken;
      if (sessionToken && typeof window !== 'undefined') {
        const currentToken = localStorage.getItem('auth_token');
        if (currentToken !== sessionToken) {
          localStorage.setItem('auth_token', sessionToken);
          apiClient.setToken(sessionToken);
        }
      }
      loadHomes();
    }
  }, [status, session, router]);

  const loadHomes = async () => {
    try {
      const data = await apiClient.getHomes();
      setHomes(data);
    } catch (error) {
      console.error('Failed to load homes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-2 text-gray-600">Welcome back, {session?.user?.name}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard/homes/join">
              <Button variant="outline">Join Home</Button>
            </Link>
            <Link href="/dashboard/homes/new">
              <Button>Create Home</Button>
            </Link>
          </div>
        </div>

        {homes.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="mb-4 text-gray-600">You don't have any homes yet.</p>
              <Link href="/dashboard/homes/new">
                <Button>Create Your First Home</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {homes.map((home) => (
              <Link key={home._id} href={`/dashboard/homes/${home._id}`}>
                <Card className="cursor-pointer transition-shadow hover:shadow-lg">
                  <CardHeader>
                    <CardTitle>{home.name}</CardTitle>
                    <CardDescription>
                      {home.members.length} member{home.members.length !== 1 ? 's' : ''}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">Owner: {home.ownerId.name}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

