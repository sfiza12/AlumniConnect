import React from 'react';
import { motion } from 'framer-motion';
import { Bell, ChevronsLeft, GraduationCap, LogOut, Search } from 'lucide-react';
import { navItems } from '../../data/constants';
import { cn, initials } from '../../lib/utils';
import { Button } from '../ui/button';

export function AppShell({ currentUser, page, onPageChange, onLogout, unreadCount = 0, children }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const availableNav = navItems.filter((item) => (
    currentUser?.role === 'student'
      ? ['mentors', 'messages', 'sessions', 'dashboard', 'profile'].includes(item.id)
      : ['requests', 'messages', 'dashboard', 'profile', 'directory'].includes(item.id)
  ));

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-zinc-950/80 backdrop-blur-xl transition-all duration-300 lg:block',
        collapsed ? 'w-20' : 'w-72'
      )}>
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-indigo-500 shadow-lg shadow-indigo-950/40">
              <GraduationCap size={21} />
            </div>
            {!collapsed && (
              <div>
                <p className="font-semibold tracking-tight text-white">AlumniConnect</p>
                <p className="text-xs text-zinc-500">Mentorship OS</p>
              </div>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setCollapsed((value) => !value)} className="hidden lg:inline-flex">
            <ChevronsLeft size={15} className={cn('transition', collapsed && 'rotate-180')} />
          </Button>
        </div>

        <nav className="space-y-1 px-3 py-4">
          {availableNav.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            const showBadge = item.id === 'messages' && unreadCount > 0;
            return (
              <button
                key={item.id}
                onClick={() => onPageChange(item.id)}
                className={cn(
                  'group relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-white',
                  active && 'bg-indigo-500/15 text-indigo-100'
                )}
              >
                {active && <motion.span layoutId="active-nav" className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-indigo-400" />}
                <Icon size={18} className="shrink-0" />
                {!collapsed && <span>{item.label}</span>}
                {showBadge && (
                  <span className={cn(
                    'grid place-items-center rounded-full bg-indigo-500 text-[10px] font-bold text-white',
                    collapsed ? 'absolute right-2 top-1.5 h-4 w-4' : 'ml-auto h-5 min-w-5 px-1'
                  )}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 p-3">
          <button
            onClick={() => onPageChange('profile')}
            className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.04] p-3 text-left transition hover:bg-white/[0.07]"
          >
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 text-sm font-bold">
              {initials(currentUser.name)}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">{currentUser.name}</p>
                <p className="truncate text-xs capitalize text-zinc-500">{currentUser.role}</p>
              </div>
            )}
          </button>
          {!collapsed && (
            <Button variant="ghost" className="mt-2 w-full justify-start text-zinc-500" onClick={onLogout}>
              <LogOut size={16} />
              Logout
            </Button>
          )}
        </div>
      </aside>

      <div className={cn('transition-all duration-300 lg:pl-72', collapsed && 'lg:pl-20')}>
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090b]/80 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <div className="relative hidden flex-1 md:block">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                className="h-10 w-full max-w-xl rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-400/40"
                placeholder="Search mentors, sessions, companies..."
              />
            </div>
            <Button variant="secondary" size="sm" className="relative ml-auto" onClick={() => onPageChange('messages')}>
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-indigo-500 text-[9px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Button>
            <button onClick={() => onPageChange('profile')} className="grid h-9 w-9 place-items-center rounded-xl bg-zinc-800 text-xs font-bold">
              {initials(currentUser.name)}
            </button>
          </div>
          <nav className="flex gap-2 overflow-x-auto px-4 pb-3 lg:hidden">
            {availableNav.map((item) => {
              const Icon = item.icon;
              const showBadge = item.id === 'messages' && unreadCount > 0;
              return (
                <button
                  key={item.id}
                  onClick={() => onPageChange(item.id)}
                  className={cn(
                    'relative flex h-10 shrink-0 items-center gap-2 rounded-xl border border-white/10 px-3 text-sm text-zinc-400',
                    page === item.id && 'border-indigo-400/30 bg-indigo-500/15 text-indigo-100'
                  )}
                >
                  <Icon size={16} />
                  {item.label}
                  {showBadge && (
                    <span className="grid h-4 w-4 place-items-center rounded-full bg-indigo-500 text-[9px] font-bold text-white">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
