import { Home, Link2, Plus } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  onCreateHome: () => void;
  onJoinHome: () => void;
}

export function EmptyState(props: EmptyStateProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mb-8 flex h-32 w-32 items-center justify-center rounded-full bg-gradient-to-br from-indigo-100 to-purple-100">
        <Home className="h-16 w-16 text-indigo-600" />
      </div>

      <h2 className="mb-3 text-3xl font-bold text-gray-900">
        Welcome to SplitHome!
      </h2>
      <p className="mb-8 max-w-md text-lg text-gray-600">
        Create your first home or join an existing one to start splitting expenses
        with your roommates.
      </p>

      <div className="flex flex-col gap-4 sm:flex-row">
        <button
          type="button"
          onClick={props.onCreateHome}
          className="group flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-indigo-300"
        >
          <Plus className="h-5 w-5" />
          Create New Home
        </button>

        <button
          type="button"
          onClick={props.onJoinHome}
          className="flex items-center justify-center gap-2 rounded-xl border-2 border-gray-300 bg-white px-6 py-3.5 font-semibold text-gray-700 transition-all duration-300 hover:border-indigo-500 hover:bg-gray-50 hover:text-indigo-600"
        >
          <Link2 className="h-5 w-5" />
          Join with Code
        </button>
      </div>
    </div>
  );
}

