'use client';

import { AddExpenseForm } from '@/components/dashboard/AddExpenseForm'
import { DashboardHeader } from '@/components/dashboard/DashboardHeader'
import { HomeSettingsForm } from '@/components/dashboard/HomeSettingsForm'
import { InviteCodeDisplay } from '@/components/dashboard/InviteCodeDisplay'
import { MemberCard } from '@/components/dashboard/MemberCard'
import { apiClient } from '@/services/api'
import type { Balance, Expense, Home as HomeType } from '@/types'
import { ChevronRight, Plus, Users } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

type Tab = 'overview' | 'members' | 'settings';

export default function HomeDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const homeId = params.homeId as string;

  const [homes, setHomes] = useState<HomeType[]>([]);
  const [home, setHome] = useState<HomeType | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [isSubmittingExpense, setIsSubmittingExpense] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    if (status === 'authenticated' && homeId) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, homeId, router]);

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [homesData, homeData, expensesData, balanceData] = await Promise.all([
        apiClient.getHomes(),
        apiClient.getHome(homeId),
        apiClient.getExpenses(homeId).catch(() => []),
        apiClient.getBalance(homeId).catch(() => null),
      ]);
      setHomes(homesData);
      setHome(homeData);
      setExpenses(expensesData);
      setBalance(balanceData);
    } catch (err) {
      console.error('Failed to load data:', err);
      const error = err as { response?: { status?: number; data?: { error?: string } }; message?: string };
      const errorMessage =
        error?.response?.data?.error ||
        error?.message ||
        'Failed to load home. Please try again.';
      setError(errorMessage);
      if (error?.response?.status === 404) {
        setError('Home not found. It may have been deleted or you may not have access.');
      } else if (error?.response?.status === 403) {
        setError('You do not have access to this home.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExpense = async (data: { amount: number; description: string }) => {
    setIsSubmittingExpense(true);
    try {
      await apiClient.createExpense(homeId, data.amount, data.description);
      await loadData();
    } catch (error) {
      console.error('Failed to add expense:', error);
      throw error;
    } finally {
      setIsSubmittingExpense(false);
    }
  };

  const handleRegenerateInviteCode = async () => {
    try {
      await apiClient.regenerateInviteCode(homeId);
      await loadData();
    } catch (error) {
      console.error('Failed to regenerate invite code:', error);
      alert('Failed to regenerate invite code. Please try again.');
    }
  };

  const handleUpdateHome = async (updates: {
    name?: string;
    description?: string;
    currency?: string;
  }) => {
    try {
      await apiClient.updateHome(homeId, updates);
      await loadData();
    } catch (error) {
      console.error('Failed to update home:', error);
      throw error;
    }
  };

  const handleDeleteHome = async () => {
    if (!confirm('Are you sure you want to delete this home? This action cannot be undone.')) {
      return;
    }
    try {
      await apiClient.deleteHome(homeId);
      router.push('/dashboard');
    } catch (error) {
      console.error('Failed to delete home:', error);
      alert('Failed to delete home. Please try again.');
    }
  };

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('Are you sure you want to remove this member?')) {
      return;
    }
    try {
      await apiClient.removeMember(homeId, userId);
      await loadData();
    } catch (error) {
      console.error('Failed to remove member:', error);
      alert('Failed to remove member. Please try again.');
    }
  };

  const currentUserId = (session?.user as { id?: string })?.id;
  const isAdmin = home
    ? home.createdBy._id === currentUserId ||
      home.members.some(
        (m) => m.userId._id === currentUserId && m.role === 'admin'
      )
    : false;

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto" />
          <p className="text-gray-600">Loading home...</p>
        </div>
      </div>
    );
  }

  if (error || !home) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <DashboardHeader
          homes={homes}
          currentHomeId={homeId}
          onHomeChange={(id) => router.push(`/dashboard/homes/${id}`)}
        />
        <div className="flex min-h-[60vh] items-center justify-center px-4">
          <div className="text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 mx-auto">
              <span className="text-3xl">🏠</span>
            </div>
            <h2 className="mb-2 text-2xl font-bold text-gray-900">
              {error ? 'Error Loading Home' : 'Home not found'}
            </h2>
            <p className="mb-6 text-gray-600">{error || 'The home you are looking for does not exist or has been deleted.'}</p>
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 font-semibold text-white transition-all hover:scale-[1.02]"
              >
                Back to Dashboard
              </button>
              <button
                type="button"
                onClick={loadData}
                className="rounded-xl border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <DashboardHeader
        homes={homes}
        currentHomeId={homeId}
        onHomeChange={(id) => router.push(`/dashboard/homes/${id}`)}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-sm text-gray-600">
          <a href="/dashboard" className="hover:text-gray-900">
            Dashboard
          </a>
          <ChevronRight className="h-4 w-4" />
          <span className="text-gray-900">{home.name}</span>
        </nav>

        {/* Home Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{home.name}</h1>
            <div className="mt-2 flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Users className="h-4 w-4" />
                {home.members.length} member{home.members.length !== 1 ? 's' : ''}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {home.members.slice(0, 4).map((member) => (
              <div
                key={member.userId._id}
                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-indigo-400 to-purple-500 text-xs font-semibold text-white"
              >
                {member.userId.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)}
              </div>
            ))}
            {home.members.length > 4 && (
              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-xs font-semibold text-gray-600">
                +{home.members.length - 4}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-2 border-b border-gray-200">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`border-b-2 px-4 py-3 font-medium transition-colors ${
              activeTab === 'overview'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('members')}
            className={`border-b-2 px-4 py-3 font-medium transition-colors ${
              activeTab === 'members'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Members
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`border-b-2 px-4 py-3 font-medium transition-colors ${
              activeTab === 'settings'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Invite & Settings
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {showExpenseForm && home ? (
              <AddExpenseForm
                home={home}
                currentUserId={currentUserId}
                onSubmit={handleAddExpense}
                onCancel={() => setShowExpenseForm(false)}
                isLoading={isSubmittingExpense}
              />
            ) : (
              <button
                type="button"
                onClick={() => setShowExpenseForm(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-white p-6 font-medium text-gray-600 transition-all hover:border-indigo-500 hover:bg-indigo-50 hover:text-indigo-600"
              >
                <Plus className="h-5 w-5" />
                Add New Expense
              </button>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold">Balance Summary</h3>
                {balance ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Expenses</p>
                      <p className="text-3xl font-bold text-gray-900">
                        ${balance.totalExpenses.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average per Person</p>
                      <p className="text-2xl font-semibold text-gray-900">
                        ${balance.averageExpense.toFixed(2)}
                      </p>
                    </div>
                    <div className="mt-6 space-y-2">
                      <p className="text-sm font-semibold text-gray-900">
                        Individual Balances:
                      </p>
                      {balance.balances.map((b) => (
                        <div
                          key={b.userId}
                          className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                        >
                          <span className="text-sm font-medium text-gray-900">
                            {b.name}
                          </span>
                          <span
                            className={`text-sm font-semibold ${
                              b.balance >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {b.balance >= 0 ? '+' : ''}${b.balance.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-600">No balance data available</p>
                )}
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-lg font-semibold">Recent Expenses</h3>
                {expenses.length === 0 ? (
                  <p className="text-gray-600">No expenses yet</p>
                ) : (
                  <div className="space-y-3">
                    {expenses.slice(0, 5).map((expense) => (
                      <div
                        key={expense._id}
                        className="flex items-center justify-between rounded-lg border border-gray-100 p-3"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {expense.description}
                          </p>
                          <p className="text-xs text-gray-500">
                            Paid by {expense.paidBy.name} •{' '}
                            {new Date(expense.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <p className="text-lg font-semibold text-gray-900">
                          ${expense.amount.toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'members' && (
          <div className="space-y-6">
            <InviteCodeDisplay
              code={home.inviteCode}
              isAdmin={isAdmin}
              onRegenerate={handleRegenerateInviteCode}
            />

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
              <h3 className="mb-4 text-lg font-semibold">Members</h3>
              <div className="space-y-3">
                {home.members.map((member) => (
                  <MemberCard
                    key={member.userId._id}
                    member={member}
                    isCurrentUser={member.userId._id === currentUserId}
                    currentUserId={currentUserId}
                    isCurrentUserAdmin={isAdmin}
                    onRemove={handleRemoveMember}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <InviteCodeDisplay
              code={home.inviteCode}
              isAdmin={isAdmin}
              onRegenerate={handleRegenerateInviteCode}
            />

            {isAdmin && (
              <HomeSettingsForm
                home={home}
                onUpdate={handleUpdateHome}
                onDelete={handleDeleteHome}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
