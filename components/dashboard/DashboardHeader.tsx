'use client';

import type { Home as HomeType } from '@/types'
import { Bell, ChevronDown, Home, LogOut, Settings, User } from 'lucide-react'
import { signOut, useSession } from 'next-auth/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

interface DashboardHeaderProps {
  homes: HomeType[];
  currentHomeId?: string;
  onHomeChange?: (homeId: string) => void;
}

export function DashboardHeader(props: DashboardHeaderProps) {
  const { data: session } = useSession();
  const [showHomeDropdown, setShowHomeDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const homeDropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const currentHome = props.homes.find((h) => h._id === props.currentHomeId);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        homeDropdownRef.current &&
        !homeDropdownRef.current.contains(event.target as Node)
      ) {
        setShowHomeDropdown(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleHomeSelect = (homeId: string) => {
    props.onHomeChange?.(homeId);
    setShowHomeDropdown(false);
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/auth/signin' });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-8">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-200">
            <Home className="h-5 w-5 text-white" />
          </div>
          <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-xl font-bold text-transparent">
            SplitHome
          </span>
        </Link>

        {/* Center: Home Selector */}
        <div className="relative flex-1 px-8" ref={homeDropdownRef}>
          <button
            type="button"
            onClick={() => setShowHomeDropdown(!showHomeDropdown)}
            className="flex w-full max-w-xs items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-left transition-all hover:border-gray-300 hover:bg-gray-100"
          >
            <Home className="h-4 w-4 text-gray-500" />
            <span className="flex-1 truncate text-sm font-medium text-gray-700">
              {currentHome ? currentHome.name : 'Select a Home'}
            </span>
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </button>

          {showHomeDropdown && (
            <div className="absolute left-8 right-0 top-full z-50 mt-2 max-w-xs rounded-xl border border-gray-200 bg-white shadow-xl">
              {props.homes.length === 0 ? (
                <div className="px-4 py-3 text-sm text-gray-500">
                  No homes yet
                </div>
              ) : (
                <div className="max-h-64 overflow-y-auto">
                  {props.homes.map((home) => (
                    <button
                      key={home._id}
                      type="button"
                      onClick={() => handleHomeSelect(home._id)}
                      className="w-full px-4 py-3 text-left text-sm transition-colors hover:bg-gray-50"
                    >
                      <div className="font-medium text-gray-900">{home.name}</div>
                      <div className="text-xs text-gray-500">
                        {home.members.length} member
                        {home.members.length !== 1 ? 's' : ''}
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <div className="border-t border-gray-200 p-2">
                <Link
                  href="/dashboard/homes/new"
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
                  onClick={() => setShowHomeDropdown(false)}
                >
                  + Create New Home
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right: Notifications + User Menu */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="relative rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
          </button>

          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-gray-100"
            >
              {session?.user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={session.user.image}
                  alt={session.user.name || 'User'}
                  className="h-8 w-8 rounded-full"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-xs font-semibold text-white">
                  {getInitials(session?.user?.name || 'U')}
                </div>
              )}
              <ChevronDown className="h-4 w-4 text-gray-500" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border border-gray-200 bg-white shadow-xl">
                <div className="border-b border-gray-200 px-4 py-3">
                  <div className="text-sm font-medium text-gray-900">
                    {session?.user?.name}
                  </div>
                  <div className="text-xs text-gray-500">{session?.user?.email}</div>
                </div>
                <div className="p-1">
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    <User className="h-4 w-4" />
                    Profile
                  </button>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-50"
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-red-600 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

