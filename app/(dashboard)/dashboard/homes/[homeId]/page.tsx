'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { apiClient } from '@/services/api';
import type { Home, Expense, Balance } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';

export default function HomeDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const homeId = params.homeId as string;

  const [home, setHome] = useState<Home | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDescription, setExpenseDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
      return;
    }

    if (status === 'authenticated' && homeId) {
      loadData();
    }
  }, [status, homeId, router]);

  const loadData = async () => {
    try {
      const [homeData, expensesData, balanceData] = await Promise.all([
        apiClient.getHome(homeId),
        apiClient.getExpenses(homeId),
        apiClient.getBalance(homeId),
      ]);
      setHome(homeData);
      setExpenses(expensesData);
      setBalance(balanceData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const amount = parseFloat(expenseAmount);
      if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid amount');
        return;
      }

      await apiClient.createExpense(homeId, amount, expenseDescription);
      setExpenseAmount('');
      setExpenseDescription('');
      setShowExpenseForm(false);
      await loadData();
    } catch (error) {
      console.error('Failed to add expense:', error);
      alert('Failed to add expense. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!home) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div>Home not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
              ← Back to Dashboard
            </Link>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">{home.name}</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowInviteDialog(true)}>
              Invite
            </Button>
            <Button onClick={() => setShowExpenseForm(!showExpenseForm)}>
              Add Expense
            </Button>
          </div>
        </div>

        {showInviteDialog && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Invite Roommates</CardTitle>
              <CardDescription>Share this token with your roommates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md bg-gray-100 p-4 font-mono text-sm">
                {home.inviteToken}
              </div>
              <p className="mt-2 text-sm text-gray-600">
                They can use this token to join your home
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  navigator.clipboard.writeText(home.inviteToken);
                  alert('Token copied to clipboard!');
                }}
              >
                Copy Token
              </Button>
              <Button
                variant="ghost"
                className="ml-2"
                onClick={() => setShowInviteDialog(false)}
              >
                Close
              </Button>
            </CardContent>
          </Card>
        )}

        {showExpenseForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Add Expense</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddExpense} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    type="text"
                    placeholder="e.g., Groceries, Rent, Utilities"
                    value={expenseDescription}
                    onChange={(e) => setExpenseDescription(e.target.value)}
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Adding...' : 'Add Expense'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowExpenseForm(false);
                      setExpenseAmount('');
                      setExpenseDescription('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Balance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                {balance ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Expenses</p>
                      <p className="text-2xl font-bold">${balance.totalExpenses.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Average per Person</p>
                      <p className="text-xl font-semibold">${balance.averageExpense.toFixed(2)}</p>
                    </div>
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-semibold">Individual Balances:</p>
                      {balance.balances.map((b) => (
                        <div key={b.userId} className="flex justify-between rounded-md bg-gray-50 p-2">
                          <span className="text-sm">{b.name}</span>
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
                    {balance.transactions.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 text-sm font-semibold">Settlements Needed:</p>
                        <div className="space-y-1">
                          {balance.transactions.map((t, idx) => {
                            const fromUser = balance.balances.find((b) => b.userId === t.from);
                            const toUser = balance.balances.find((b) => b.userId === t.to);
                            return (
                              <p key={idx} className="text-sm text-gray-600">
                                {fromUser?.name} → {toUser?.name}: ${t.amount.toFixed(2)}
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-600">No balance data available</p>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Recent Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                {expenses.length === 0 ? (
                  <p className="text-gray-600">No expenses yet</p>
                ) : (
                  <div className="space-y-3">
                    {expenses.map((expense) => (
                      <div
                        key={expense._id}
                        className="flex items-center justify-between rounded-md border p-3"
                      >
                        <div>
                          <p className="font-medium">{expense.description}</p>
                          <p className="text-sm text-gray-600">
                            Paid by {expense.paidBy.name} •{' '}
                            {new Date(expense.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <p className="text-lg font-semibold">${expense.amount.toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

