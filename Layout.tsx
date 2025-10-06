import React, { useState, useRef, useEffect } from 'react';
import type { Page, TeamMember } from '../types';
import { HomeIcon, UserSquareIcon, FlameIcon, CheckSquareIcon, TrendingUpIcon, CalendarIcon, FileTextIcon, UsersIcon, MailIcon, SparklesIcon, SettingsIcon, LogOutIcon, BotIcon, ChevronDownIcon } from './Icons';

interface LayoutProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  onLogout: () => void;
  children: React.ReactNode;
  currentUser: TeamMember;
}

// FIX: Explicitly typed `navItems` to ensure `item.page` is of type `Page`.
const navItems: { name: string; icon: React.FC<{ className?: string }>; page: Page }[] = [
    { name: 'Dashboard', icon: HomeIcon, page: 'dashboard' },
    { name: 'Contacts', icon: UserSquareIcon, page: 'contacts' },
    { name: 'Leads', icon: FlameIcon, page: 'leads' },
    { name: 'Tasks', icon: CheckSquareIcon, page: 'tasks' },
    { name: 'Deals', icon: TrendingUpIcon, page: 'deals' },
    { name: 'Calendar', icon: CalendarIcon, page: 'calendar' },
    { name: 'Invoices', icon: FileTextIcon, page: 'invoices' },
    { name: 'Team', icon: UsersIcon, page: 'team' },
    { name: 'Emails', icon: MailIcon, page: 'emails' },
    { name: 'AI Assistant', icon: SparklesIcon, page: 'ai-assistant' },
];

export const Layout: React.FC<LayoutProps> = ({ activePage, setActivePage, onLogout, children, currentUser }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
            setProfileOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const SidebarContent = () => (
     <div className="flex flex-col h-full">
        <div className="flex items-center justify-center h-16 border-b border-gray-200 dark:border-gray-700 flex-shrink-0 px-4">
            <BotIcon className="h-8 w-8 text-primary-600" />
            <span className="ml-3 text-xl font-bold text-gray-800 dark:text-white">ZIYA CRM</span>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
            {navItems.map((item) => (
                <a
                    key={item.name}
                    href="#"
                    onClick={(e) => { e.preventDefault(); setActivePage(item.page); setSidebarOpen(false); }}
                    className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        activePage === item.page
                        ? 'bg-primary-600 text-white shadow'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700'
                    }`}
                >
                    <item.icon className="w-5 h-5 mr-3" />
                    {item.name}
                </a>
            ))}
        </nav>
        <div className="p-4 border-t border-gray-200 dark:border-gray-700">
             <a
                href="#"
                onClick={(e) => { e.preventDefault(); setActivePage('settings'); }}
                className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                    activePage === 'settings'
                    ? 'bg-gray-200 text-gray-900 dark:bg-gray-700 dark:text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
            >
                <SettingsIcon className="w-5 h-5 mr-3" />
                Settings
            </a>
        </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      {/* Mobile Sidebar */}
      <div className={`fixed inset-0 z-40 flex md:hidden ${isSidebarOpen ? '' : 'pointer-events-none'}`}>
          <div 
            className={`fixed inset-0 bg-black/60 transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}
            onClick={() => setSidebarOpen(false)}
          ></div>
          <div className={`relative flex-1 flex flex-col max-w-xs w-full bg-white dark:bg-gray-800 transform transition-transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
              <div className="absolute top-0 right-0 -mr-12 pt-2">
                  <button onClick={() => setSidebarOpen(false)} className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                      <span className="sr-only">Close sidebar</span>
                      <svg className="h-6 w-6 text-white" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
              </div>
              <SidebarContent />
          </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
           <div className="bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full">
             <SidebarContent />
           </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 w-0 overflow-hidden">
        <header className="relative z-10 flex-shrink-0 flex h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
          <button onClick={() => setSidebarOpen(true)} className="px-4 border-r border-gray-200 dark:border-gray-700 text-gray-500 focus:outline-none focus:bg-gray-100 focus:text-gray-600 md:hidden">
            <span className="sr-only">Open sidebar</span>
            <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <div className="flex-1 px-4 sm:px-6 flex justify-between items-center">
            <div>
              {/* Header content, e.g., search bar can go here */}
            </div>
            <div className="ml-4 flex items-center md:ml-6">
              <div className="ml-3 relative" ref={profileRef}>
                <div>
                  <button onClick={() => setProfileOpen(!isProfileOpen)} className="max-w-xs bg-white dark:bg-gray-800 rounded-full flex items-center text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                    <span className="sr-only">Open user menu</span>
                    <img className="h-8 w-8 rounded-full" src={currentUser.avatarUrl} alt={currentUser.name} />
                    <span className="hidden md:flex items-center ml-3 text-sm font-medium text-gray-700 dark:text-gray-200">
                        {currentUser.name}
                        <ChevronDownIcon className="ml-1 h-4 w-4 text-gray-500" />
                    </span>
                  </button>
                </div>
                {isProfileOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white dark:bg-gray-700 ring-1 ring-black ring-opacity-5 focus:outline-none">
                    <a href="#" onClick={(e) => { e.preventDefault(); setActivePage('settings'); setProfileOpen(false); }} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-600">Your Profile</a>
                    <a href="#" onClick={(e) => { e.preventDefault(); onLogout(); }} className="block px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">Sign out</a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 relative overflow-y-auto focus:outline-none">
          <div className="py-8 px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};