// src/components/layout/UserLayout.jsx
import { useState } from 'react';
import {
  LayoutDashboard,
  Ticket,
  Search,
  User,
  LogOut,
  Settings,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import NotificationPanel from '../common/NotificationPanel';
import InnBusLogo from '../../assets/InnBusLogo.svg';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', sub: 'Overview and stats', icon: LayoutDashboard },
  { id: 'bookings',  label: 'My Bookings', sub: 'View all trips',    icon: Ticket },
];

const navAccount = [
  { id: 'profile',  label: 'Profile',  sub: 'Personal information', icon: User },
  { id: 'settings', label: 'Settings', sub: 'Preferences & more',   icon: Settings },
];

const topBarTitles = {
  dashboard: 'Dashboard',
  bookings:  'Bookings',
  profile:   'Profile',
  settings:  'Settings',
};

const NavButton = ({ item, isActive, onClick, darkMode, collapsed }) => {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-left cursor-pointer transition-all duration-200 ${
        collapsed ? 'justify-center' : ''
      } ${
        isActive
          ? 'bg-purple-600/20 text-purple-400'
          : darkMode
            ? 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
      }`}
    >
      <Icon size={18} className="shrink-0" />
      {!collapsed && (
        <div className="overflow-hidden">
          <p className="text-sm font-medium leading-tight">{item.label}</p>
          <p className={`text-[10px] ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>{item.sub}</p>
        </div>
      )}
    </button>
  );
};

const UserLayout = ({
  activeNav, onNavChange,
  searchQuery, onSearchChange,
  userName, userInitial, userEmail,
  onLogout,
  darkMode, onToggleDarkMode,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const sidebar   = darkMode ? 'bg-[#0f1629] border-white/5'   : 'bg-white border-gray-200';
  const page      = darkMode ? 'bg-[#0b1120] text-white'        : 'bg-gray-50 text-gray-900';
  const topbar    = darkMode ? 'bg-[#0f1629]/80 border-white/5' : 'bg-white/80 border-gray-200';
  const searchBg  = darkMode
    ? 'bg-[#1a2236] border-white/10 text-gray-300 placeholder-gray-500'
    : 'bg-gray-100 border-gray-200 text-gray-700 placeholder-gray-400';
  const mutedText = darkMode ? 'text-gray-500' : 'text-gray-400';
  const edgeTab   = darkMode
    ? 'bg-[#0f1629] border-white/10 text-gray-400 hover:text-white hover:border-white/25'
    : 'bg-white border-gray-200 text-gray-400 hover:text-gray-700 hover:border-gray-300 shadow-sm';

  return (
    <div className={`flex h-screen overflow-hidden ${page}`}>

      {/* Sidebar wrapper */}
      <div className="relative shrink-0 h-full">

        {/* Floating edge toggle */}
        <button
          onClick={() => setSidebarOpen((o) => !o)}
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className={`absolute -right-3 top-1/2 -translate-y-1/2 z-30 w-5 h-5 rounded-full border flex items-center justify-center cursor-pointer transition-all duration-200 ${edgeTab}`}
        >
          {sidebarOpen ? <PanelLeftClose size={12} /> : <PanelLeftOpen size={12} />}
        </button>

        <aside
          className={`h-full flex flex-col border-r transition-all duration-300 ${sidebar} ${
            sidebarOpen ? 'w-59' : 'w-16'
          }`}
        >
          {/* Logo */}
          <div className={`flex items-center border-b ${darkMode ? 'border-white/5' : 'border-gray-100'} ${
            sidebarOpen ? 'gap-3 px-4 py-4' : 'px-3 py-5 justify-center'
          }`}>
            {sidebarOpen ? (
              <div className="flex items-center gap-1 min-w-0">
                <div className={`${darkMode ? 'bg-white/10' : 'bg-purple-50'} rounded-lg p-1.5 shrink-0`}>
                  <img src={InnBusLogo} alt="InnBus Logo" className="w-8 h-8 object-contain" />
                </div>
                <div className="min-w-0">
                  <h1 className="font-bold text-base leading-tight text-yellow-500 truncate">Linda's InnBus</h1>
                  <p className={`text-[10px] ${mutedText} truncate`}>Travel Management</p>
                </div>
              </div>
            ) : (
              <div className={`${darkMode ? 'bg-white/8' : 'bg-purple-50'} rounded-lg p-1.5`}>
                <img src={InnBusLogo} alt="InnBus Logo" className="w-7 h-7 object-contain" />
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="flex-1 px-2 py-3">
            {sidebarOpen && (
              <p className={`text-[10px] font-semibold uppercase tracking-wider px-3 mb-2 ${mutedText}`}>
                Main Menu
              </p>
            )}
            {navItems.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                isActive={activeNav === item.id}
                onClick={() => onNavChange(item.id)}
                darkMode={darkMode}
                collapsed={!sidebarOpen}
              />
            ))}
            {sidebarOpen
              ? <p className={`text-[10px] font-semibold uppercase tracking-wider px-3 mb-2 mt-5 ${mutedText}`}>Account</p>
              : <div className={`my-3 mx-2 border-t ${darkMode ? 'border-white/5' : 'border-gray-100'}`} />
            }
            {navAccount.map((item) => (
              <NavButton
                key={item.id}
                item={item}
                isActive={activeNav === item.id}
                onClick={() => onNavChange(item.id)}
                darkMode={darkMode}
                collapsed={!sidebarOpen}
              />
            ))}
          </nav>

          {/* User section */}
          <div className={`px-2 py-4 border-t ${darkMode ? 'border-white/5' : 'border-gray-100'}`}>
            <div className={`flex items-center gap-3 px-2 ${!sidebarOpen ? 'justify-center flex-col' : ''}`}>
              <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {userInitial}
              </div>
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{userName}</p>
                  <p className={`text-[10px] ${mutedText} truncate`}>{userEmail || 'No email'}</p>
                </div>
              )}
              <LogOut
                size={15}
                title="Logout"
                className={`cursor-pointer transition-colors shrink-0 ${
                  darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-gray-400 hover:text-gray-700'
                }`}
                onClick={onLogout}
              />
            </div>
          </div>
        </aside>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-full">

        {/* Top Bar */}
        <header className={`flex items-center justify-between px-6 py-4 backdrop-blur border-b shrink-0 ${topbar}`}>
          <h2 className="text-xl font-bold">{topBarTitles[activeNav] || 'Dashboard'}</h2>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
              <input
                type="text"
                placeholder="Search bookings, routes..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className={`border rounded-lg pl-9 pr-4 py-2 text-sm w-64 focus:outline-none focus:ring-1 focus:ring-purple-500 ${searchBg}`}
              />
            </div>

            <button
              onClick={onToggleDarkMode}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                darkMode
                  ? 'text-gray-400 hover:text-yellow-300 hover:bg-white/5'
                  : 'text-gray-500 hover:text-purple-600 hover:bg-gray-100'
              }`}
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <NotificationPanel storageKey="innbus_user_notifications" />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default UserLayout;