import type { Home as HomeType } from '@/types'
import { Home, MoreVertical, Users } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

interface HomeCardProps {
  home: HomeType;
}

const pastelColors = [
  'bg-blue-100 text-blue-700',
  'bg-pink-100 text-pink-700',
  'bg-yellow-100 text-yellow-700',
  'bg-green-100 text-green-700',
  'bg-purple-100 text-purple-700',
  'bg-indigo-100 text-indigo-700',
];

export function HomeCard(props: HomeCardProps) {
  const { home } = props;
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const colorClass =
    pastelColors[home._id.charCodeAt(0) % pastelColors.length];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setShowMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const visibleMembers = home.members.slice(0, 4);
  const remainingCount = home.members.length - 4;

  return (
    <div className="group relative rounded-2xl border border-gray-200 bg-white p-6 shadow-lg transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
      <div className="mb-4 flex items-start justify-between">
        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorClass}`}>
          <Home className="h-6 w-6" />
        </div>
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="rounded-lg p-1.5 text-gray-400 opacity-0 transition-all group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-600"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full z-10 mt-2 w-48 rounded-xl border border-gray-200 bg-white shadow-xl">
              <Link
                href={`/dashboard/homes/${home._id}`}
                className="block px-4 py-2 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                onClick={() => setShowMenu(false)}
              >
                View Details
              </Link>
              <button
                type="button"
                className="block w-full px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50"
              >
                Settings
              </button>
            </div>
          )}
        </div>
      </div>

      <Link href={`/dashboard/homes/${home._id}`}>
        <h3 className="mb-2 text-xl font-bold text-gray-900">{home.name}</h3>
      </Link>

      <div className="mb-4 flex items-center gap-2 text-sm text-gray-600">
        <Users className="h-4 w-4" />
        <span>{home.members.length} member{home.members.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="mb-4 flex items-center gap-2">
        {visibleMembers.map((member, index) => (
          <div
            key={member.userId._id}
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-indigo-400 to-purple-500 text-xs font-semibold text-white"
            style={{ marginLeft: index > 0 ? '-8px' : '0' }}
          >
            {getInitials(member.userId.name)}
          </div>
        ))}
        {remainingCount > 0 && (
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-xs font-semibold text-gray-600">
            +{remainingCount}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 pt-4">
        <div className="text-sm text-gray-500">Total Expenses</div>
        <div className="text-sm font-semibold text-gray-900">$0.00</div>
      </div>
    </div>
  );
}

