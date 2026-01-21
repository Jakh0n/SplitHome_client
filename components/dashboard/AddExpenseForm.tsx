'use client';

import type { Home } from '@/types'
import { Check, DollarSign, FileText, X } from 'lucide-react'
import { useState } from 'react'

interface AddExpenseFormProps {
  home: Home;
  currentUserId?: string;
  onSubmit: (data: { amount: number; description: string }) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

const expenseCategories = [
  { id: 'groceries', label: 'Groceries', icon: '🛒', color: 'bg-green-100 text-green-700' },
  { id: 'rent', label: 'Rent', icon: '🏠', color: 'bg-blue-100 text-blue-700' },
  { id: 'utilities', label: 'Utilities', icon: '⚡', color: 'bg-yellow-100 text-yellow-700' },
  { id: 'internet', label: 'Internet', icon: '📶', color: 'bg-purple-100 text-purple-700' },
  { id: 'cleaning', label: 'Cleaning', icon: '🧹', color: 'bg-pink-100 text-pink-700' },
  { id: 'food', label: 'Food & Dining', icon: '🍔', color: 'bg-orange-100 text-orange-700' },
  { id: 'transport', label: 'Transport', icon: '🚗', color: 'bg-indigo-100 text-indigo-700' },
  { id: 'other', label: 'Other', icon: '📝', color: 'bg-gray-100 text-gray-700' },
];

export function AddExpenseForm(props: AddExpenseFormProps) {
  const { home, currentUserId, onSubmit, onCancel, isLoading = false } = props;
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [errors, setErrors] = useState<{ amount?: string; description?: string }>({});
  const [showSuccess, setShowSuccess] = useState(false);

  const currentUser =
    home.members.find((m) => m.userId._id === currentUserId)?.userId ||
    home.createdBy;

  const memberCount = home.members.length;
  const amountNum = parseFloat(amount) || 0;
  const splitAmount = memberCount > 0 ? amountNum / memberCount : 0;

  const validateForm = () => {
    const newErrors: { amount?: string; description?: string } = {};

    if (!amount || amountNum <= 0) {
      newErrors.amount = 'Please enter a valid amount greater than 0';
    }

    if (amountNum > 1000000) {
      newErrors.amount = 'Amount is too large (max $1,000,000)';
    }

    if (!description.trim()) {
      newErrors.description = 'Please enter a description';
    }

    if (description.trim().length > 200) {
      newErrors.description = 'Description must be less than 200 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await onSubmit({
        amount: amountNum,
        description: description.trim(),
      });

      setShowSuccess(true);
      setTimeout(() => {
        setAmount('');
        setDescription('');
        setSelectedCategory('');
        setErrors({});
        setShowSuccess(false);
        onCancel();
      }, 1500);
    } catch (error) {
      console.error('Failed to add expense:', error);
    }
  };

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId);
    const category = expenseCategories.find((c) => c.id === categoryId);
    if (category && !description) {
      setDescription(category.label);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Add Expense</h3>
          <p className="mt-1 text-sm text-gray-600">
            Paid by {currentUser.name} • Split equally among {memberCount} member
            {memberCount !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {showSuccess && (
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-green-700">
          <Check className="h-5 w-5" />
          <span className="font-medium">Expense added successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Category Selection */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Category
          </label>
          <div className="grid grid-cols-4 gap-2">
            {expenseCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategorySelect(category.id)}
                className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all ${
                  selectedCategory === category.id
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <span className="text-2xl">{category.icon}</span>
                <span className="text-xs font-medium">{category.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label
            htmlFor="amount"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Amount
          </label>
          <div className="relative">
            <DollarSign className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              max="1000000"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (errors.amount) {
                  setErrors({ ...errors, amount: undefined });
                }
              }}
              required
              className={`w-full rounded-xl border py-3 pl-12 pr-4 text-lg font-semibold transition-all focus:outline-none focus:ring-2 ${
                errors.amount
                  ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-gray-200 bg-gray-50 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
          </div>
          {errors.amount && (
            <p className="mt-1 text-sm text-red-600">{errors.amount}</p>
          )}
          {amountNum > 0 && (
            <p className="mt-2 text-sm text-gray-600">
              Each person owes: <span className="font-semibold text-gray-900">{formatCurrency(splitAmount)}</span>
            </p>
          )}
        </div>

        {/* Description Input */}
        <div>
          <label
            htmlFor="description"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Description
          </label>
          <div className="relative">
            <FileText className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
            <input
              id="description"
              type="text"
              placeholder="e.g., Groceries, Rent, Utilities"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors({ ...errors, description: undefined });
                }
              }}
              maxLength={200}
              required
              className={`w-full rounded-xl border py-3 pl-12 pr-4 transition-all focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500/20'
                  : 'border-gray-200 bg-gray-50 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
          </div>
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            {description.length}/200 characters
          </p>
        </div>

        {/* Split Preview */}
        {amountNum > 0 && memberCount > 0 && (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <h4 className="mb-3 text-sm font-semibold text-gray-900">
              Split Preview
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Total Amount</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(amountNum)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Split among {memberCount} people</span>
                <span className="font-semibold text-indigo-600">
                  {formatCurrency(splitAmount)} each
                </span>
              </div>
              <div className="mt-3 border-t border-gray-200 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    {currentUser.name} paid
                  </span>
                  <span className="font-semibold text-green-600">
                    {formatCurrency(amountNum)}
                  </span>
                </div>
                <div className="mt-2 text-xs text-gray-500">
                  Others will owe {formatCurrency(splitAmount)} each
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading || !amount || !description.trim()}
            className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
          >
            {isLoading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                Add Expense
                <span className="text-lg">→</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

