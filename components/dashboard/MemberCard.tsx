import { Crown, User, MoreVertical, Trash2 } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { Home } from '@/types';

interface MemberCardProps {
  member: Home['members'][0];
  isCurrentUser: boolean;
  currentUserId?: string;
  isCurrentUserAdmin?: boolean;
  onRemove?: (userId: string) => void;
}

export function MemberCard(props: MemberCardProps) {
  const { member, isCurrentUser, currentUserId, isCurrentUserAdmin, onRemove } = props;
  const isAdmin = member.role === 'admin';
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  const joinedDate = new Date(member.joinedAt).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 transition-all hover:shadow-md">
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 text-sm font-semibold text-white">
            {getInitials(member.userId.name)}
          </div>
          {isAdmin && (
            <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-400">
              <Crown className="h-3 w-3 text-yellow-900" />
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-gray-900">{member.userId.name}</h4>
            {isAdmin && (
              <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-800">
                Admin
              </span>
            )}
            {!isAdmin && (
              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                Member
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500">{member.userId.email}</p>
          <p className="text-xs text-gray-400">Joined {joinedDate}</p>
        </div>
      </div>

      {isCurrentUserAdmin && !isCurrentUser && onRemove && (
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setShowMenu(!showMenu)}
            className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-full z-10 mt-2 w-48 rounded-xl border border-gray-200 bg-white shadow-xl">
              <button
                type="button"
                onClick={() => {
                  onRemove(member.userId._id);
                  setShowMenu(false);
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Remove Member
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

