'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/lib/auth-store';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Briefcase,
  FileText,
  Wrench,
  HardHat,
  Settings,
  ChevronLeft,
} from 'lucide-react';
import { useState } from 'react';

const adminNavItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Customers', href: '/customers', icon: Users },
  { label: 'Jobs', href: '/jobs', icon: Briefcase },
  { label: 'Calendar', href: '/calendar', icon: Calendar },
  { label: 'Services', href: '/services', icon: Wrench },
  { label: 'Invoices', href: '/invoices', icon: FileText },
  { label: 'Workers', href: '/workers', icon: HardHat },
  { label: 'Settings', href: '/settings', icon: Settings },
];

const workerNavItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'My Jobs', href: '/jobs', icon: Briefcase },
  { label: 'Calendar', href: '/calendar', icon: Calendar },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);

  const isAdmin = user?.role === 'admin';
  const navItems = isAdmin ? adminNavItems : workerNavItems;

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-gray-900 text-white transition-all duration-300 flex flex-col',
        collapsed ? 'w-16' : 'w-64',
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-gray-800">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center font-bold text-sm">
              SO
            </div>
            <span className="text-lg font-semibold">ServiceOps</span>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
        >
          <ChevronLeft
            className={cn('h-5 w-5 transition-transform', collapsed && 'rotate-180')}
          />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white',
                collapsed && 'justify-center',
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      {!collapsed && user && (
        <div className="p-4 border-t border-gray-800">
          <div className="text-sm font-medium truncate">
            {user.firstName} {user.lastName}
          </div>
          <div className="text-xs text-gray-400 capitalize">{user.role}</div>
        </div>
      )}
    </aside>
  );
}
