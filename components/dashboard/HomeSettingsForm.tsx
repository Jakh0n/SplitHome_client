'use client';

import { useState } from 'react';
import type { Home } from '@/types';

interface HomeSettingsFormProps {
  home: Home;
  onUpdate: (updates: {
    name?: string;
    description?: string;
    currency?: string;
  }) => Promise<void>;
  onDelete: () => Promise<void>;
}

const currencies = [
  { code: 'USD', symbol: '$', flag: '🇺🇸' },
  { code: 'EUR', symbol: '€', flag: '🇪🇺' },
  { code: 'KRW', symbol: '₩', flag: '🇰🇷' },
  { code: 'GBP', symbol: '£', flag: '🇬🇧' },
  { code: 'JPY', symbol: '¥', flag: '🇯🇵' },
];

export function HomeSettingsForm(props: HomeSettingsFormProps) {
  const { home, onUpdate, onDelete } = props;
  const [name, setName] = useState(home.name);
  const [description, setDescription] = useState(home.description || '');
  const [currency, setCurrency] = useState(home.currency || 'USD');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ name?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: { name?: string } = {};
    if (name.trim().length < 3 || name.trim().length > 50) {
      newErrors.name = 'Name must be between 3 and 50 characters';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setIsLoading(true);
    try {
      await onUpdate({
        name: name.trim(),
        description: description.trim() || undefined,
        currency,
      });
    } catch (error) {
      console.error('Failed to update home:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-lg">
      <h3 className="mb-4 text-lg font-semibold">Home Settings</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Home Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors({});
            }}
            className={`mt-1 w-full rounded-xl border px-4 py-3 focus:outline-none focus:ring-2 ${
              errors.name
                ? 'border-red-300 bg-red-50 focus:border-red-500 focus:ring-red-500/20'
                : 'border-gray-200 bg-gray-50 focus:border-indigo-500 focus:ring-indigo-500/20'
            }`}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={500}
            className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <p className="mt-1 text-xs text-gray-500">
            {description.length}/500 characters
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Currency
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {currencies.map((curr) => (
              <option key={curr.code} value={curr.code}>
                {curr.flag} {curr.code} ({curr.symbol})
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 font-semibold text-white transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="rounded-xl border border-red-300 bg-white px-4 py-2.5 font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            Delete Home
          </button>
        </div>
      </form>
    </div>
  );
}

