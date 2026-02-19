'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { 
  ClockIcon,
  SparklesIcon,
  Cog6ToothIcon,
  UserIcon,
  ShieldCheckIcon,
  DocumentTextIcon,
  CreditCardIcon,
  ArrowRightOnRectangleIcon,
  HomeIcon
} from '@heroicons/react/24/outline';
import { apiService } from '@/lib/api';

interface SidebarProps {
  user: {
    id?: string;
    email: string;
    profile?: {
      firstName?: string;
      lastName?: string;
      avatar?: string;
    };
  };
}

const navigation = [
  { 
    name: 'Dashboard', 
    href: '/dashboard', 
    icon: HomeIcon,
    current: false 
  },
  { 
    name: 'My Activity', 
    href: '/dashboard/activity', 
    icon: ClockIcon,
    current: false 
  },
  { 
    name: 'Personalize', 
    href: '/dashboard/personalize', 
    icon: SparklesIcon,
    current: false 
  },
  { 
    name: 'Settings', 
    href: '/dashboard/settings', 
    icon: Cog6ToothIcon,
    current: false 
  },
];

const settingsNavigation = [
  { 
    name: 'Personal Profile', 
    href: '/dashboard/settings/profile', 
    icon: UserIcon,
    current: false 
  },
  { 
    name: 'Security & access', 
    href: '/dashboard/settings/security', 
    icon: ShieldCheckIcon,
    current: false 
  },
  { 
    name: 'Data & privacy', 
    href: '/dashboard/settings/privacy', 
    icon: DocumentTextIcon,
    current: false 
  },
  { 
    name: 'Billing', 
    href: '/dashboard/settings/billing', 
    icon: CreditCardIcon,
    current: false 
  },
];

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await apiService.logout();
      router.push('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
      router.push('/auth/login');
    }
  };

  const isSettingsPage = pathname?.startsWith('/dashboard/settings');

  return (
    <div className="h-full flex flex-col bg-white rounded-[25px] shadow-lg border border-gray-100 relative z-10 overflow-hidden">
      {/* Logo section with gradient background */}
      <div className="flex h-20 shrink-0 items-center px-6 bg-gradient-to-r from-white to-gray-50 rounded-t-[25px]">
        <Link href="/dashboard" className="flex items-center">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mr-3 shadow-md">
            <img src="/logo.png" alt="Meeting Copilot Logo" className="w-7 h-7 object-contain" />
          </div>
          <div>
            <span className="text-xl font-medium text-gray-900 block font-display">Meeting Copilot</span>
            <span className="text-xs text-gray-500 block font-sans">AI Meeting Assistant</span>
          </div>
        </Link>
      </div>

      {/* Navigation with custom scrollbar */}
      <nav className="flex flex-1 flex-col px-6 py-6">
        <div className="flex flex-1 flex-col">
          {/* Main Navigation */}
          <div className="flex-1 custom-scrollbar overflow-y-auto pr-2">
            <ul role="list" className="space-y-2 mb-8">
              {navigation.map((item) => {
                const isActive = pathname === item.href || 
                  (item.href === '/dashboard/settings' && isSettingsPage);
                
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      className={classNames(
                        isActive
                          ? 'bg-purple-50 text-gray-900 shadow-sm border border-purple-100'
                          : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50 border border-transparent',
                        'group flex gap-x-3 rounded-[15px] p-3 text-sm leading-6 font-medium transition-all duration-200 font-sans'
                      )}
                    >
                      <div className={classNames(
                        isActive 
                          ? 'bg-white text-gray-900 shadow-sm' 
                          : 'bg-gray-50 text-gray-400 group-hover:bg-white group-hover:text-gray-900',
                        'rounded-full p-1 h-7 w-7 flex items-center justify-center transition-all duration-200'
                      )}>
                        <item.icon
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      {item.name}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Settings Submenu */}
            {isSettingsPage && (
              <div>
                <div className="text-xs font-semibold leading-6 text-gray-400 uppercase tracking-wide px-2 mb-2 font-sans">
                  Settings
                </div>
                <ul role="list" className="space-y-2">
                  {settingsNavigation.map((item) => {
                    const isActive = pathname === item.href;
                    
                    return (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          className={classNames(
                            isActive
                              ? 'bg-purple-50 text-gray-900 shadow-sm border border-purple-100'
                              : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50 border border-transparent',
                            'group flex gap-x-3 rounded-[15px] p-3 pl-4 text-sm leading-6 font-medium transition-all duration-200 font-sans'
                          )}
                        >
                          <div className={classNames(
                            isActive 
                              ? 'bg-white text-gray-900 shadow-sm' 
                              : 'bg-gray-50 text-gray-400 group-hover:bg-white group-hover:text-gray-900',
                            'rounded-full p-1 h-6 w-6 flex items-center justify-center transition-all duration-200'
                          )}>
                            <item.icon
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          </div>
                          {item.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* User summary */}
          {user && (
            <div className="border-t border-gray-100 pt-4 mt-4 mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center font-display font-medium">
                  {(user.profile?.firstName?.[0] || user.email[0]).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 font-display">
                    {[user.profile?.firstName, user.profile?.lastName].filter(Boolean).join(' ') || 'User'}
                  </p>
                  <p className="text-xs text-gray-500 font-sans">{user.email}</p>
                </div>
              </div>
            </div>
          )}

          {/* Sign Out - Fixed at bottom */}
          <div className="border-t border-gray-100 pt-4">
            <button
              onClick={handleLogout}
              className="group flex w-full gap-x-3 rounded-[15px] p-3 text-sm leading-6 font-medium text-gray-700 hover:text-purple-700 hover:bg-purple-50 transition-all duration-200 border border-transparent hover:border-purple-100 font-sans"
            >
              <div className="bg-gray-50 text-gray-400 group-hover:bg-white group-hover:text-primary-foreground rounded-full p-1 h-7 w-7 flex items-center justify-center transition-all duration-200">
                <ArrowRightOnRectangleIcon
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              </div>
              Sign out
            </button>
          </div>
        </div>
      </nav>
      
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-24 h-32 bg-gradient-to-b from-purple-50 to-transparent rounded-tl-[25px] opacity-40 pointer-events-none"></div>
      <div className="absolute top-0 right-0 w-24 h-32 bg-gradient-to-b from-purple-50 to-transparent rounded-tr-[25px] opacity-40 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-24 h-32 bg-gradient-to-t from-purple-50 to-transparent rounded-br-[25px] opacity-40 pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-24 h-32 bg-gradient-to-t from-purple-50 to-transparent rounded-bl-[25px] opacity-40 pointer-events-none"></div>
      
      {/* Bottom gradient */}
      <div className="h-4 bg-gradient-to-t from-gray-50 to-white rounded-b-[25px]"></div>
    </div>
  );
} 