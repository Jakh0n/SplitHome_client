'use client';

import { CreateHomeModal } from '@/components/dashboard/CreateHomeModal';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { EmptyState } from '@/components/dashboard/EmptyState';
import { HomeCard } from '@/components/dashboard/HomeCard';
import { JoinHomeModal } from '@/components/dashboard/JoinHomeModal';
import { apiClient } from '@/services/api';
import type { Home } from '@/types';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [homes, setHomes] = useState<Home[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [currentHomeId, setCurrentHomeId] = useState<string | undefined>();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    if (status === 'authenticated' && session) {
      const sessionToken = (session as { accessToken?: string })?.accessToken;
      if (sessionToken && typeof window !== 'undefined') {
        const currentToken = localStorage.getItem('auth_token');
        if (currentToken !== sessionToken) {
          localStorage.setItem('auth_token', sessionToken);
          apiClient.setToken(sessionToken);
        }
      }
      loadHomes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, session, router]);

  const loadHomes = async () => {
    try {
      const data = await apiClient.getHomes();
      setHomes(data);
      if (data.length > 0 && !currentHomeId) {
        setCurrentHomeId(data[0]._id);
      }
    } catch (error) {
      console.error('Failed to load homes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateHome = async (data: {
    name: string;
    description?: string;
    currency: string;
  }) => {
    const home = await apiClient.createHome(data.name, data.description, data.currency);
    await loadHomes();
    router.push(`/dashboard/homes/${home._id}`);
  };

  const handleJoinHome = async (code: string) => {
    const home = await apiClient.joinHome(code);
    await loadHomes();
    router.push(`/dashboard/homes/${home._id}`);
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <DashboardHeader
        homes={homes}
        currentHomeId={currentHomeId}
        onHomeChange={setCurrentHomeId}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        {homes.length === 0 ? (
          <EmptyState
            onCreateHome={() => setShowCreateModal(true)}
            onJoinHome={() => setShowJoinModal(true)}
          />
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Your Homes</h1>
                <p className="mt-1 text-gray-600">
                  Manage expenses and balances with your roommates
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {homes.map((home) => (
                <HomeCard key={home._id} home={home} />
              ))}
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-white text-gray-400 transition-all hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-600"
              >
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                  <span className="text-2xl">+</span>
                </div>
                <span className="font-medium">Create New Home</span>
              </button>
            </div>
          </>
        )}
      </main>

      <CreateHomeModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateHome}
      />

      <JoinHomeModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onSubmit={handleJoinHome}
      />
    </div>
  );
}
