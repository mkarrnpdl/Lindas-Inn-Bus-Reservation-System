import {
  LayoutDashboard,
  Ticket,
  Search,
  User,
  LogOut,
  Settings,
} from 'lucide-react';
import NotificationPanel from '../common/NotificationPanel';
import InnBusLogo from '../../assets/InnBusLogo.svg';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', sub: 'Overview and stats', icon: LayoutDashboard },
  { id: 'bookings', label: 'My Bookings', sub: 'View all trips', icon: Ticket },
];

const navAccount = [
  { id: 'profile', label: 'Profile', sub: 'Personal information', icon: User },
  { id: 'settings', label: 'Settings', sub: 'Preferences & more', icon: Settings },
];

const topBarTitles = {
  dashboard: 'Dashboard',
  bookings: 'Bookings',
  profile: 'Profile',
  settings: 'Settings',
};

const NavButton = ({ item, isActive, onClick }) => {
  const Icon = item.icon;
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-left cursor-pointer transition-colors ${
        isActive
          ? 'bg-purple-600/20 text-purple-400'
          : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
      }`}
    >
      <Icon size={18} />
      <div>
        <p className="text-sm font-medium">{item.label}</p>
        <p className="text-[10px] text-gray-500">{item.sub}</p>
      </div>
    </button>
  );
};

const UserLayout = ({ activeNav, onNavChange, searchQuery, onSearchChange, userName, userInitial, userEmail, onLogout, children }) => {
  return (
    <div className="flex min-h-screen bg-[#0b1120] text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0f1629] flex flex-col border-r border-white/5 shrink-0">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/5">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
            <img src={InnBusLogo} alt="InnBus Logo" className="w-9 h-9 object-contain" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-yellow-500">Linda's InnBus</h1>
            <p className="text-[11px] text-gray-500">Travel Management System</p>
          </div>
        </div>

        {/* Nav - Main */}
        <nav className="flex-1 px-3 py-4">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">Main Menu</p>
          {navItems.map((item) => (
            <NavButton key={item.id} item={item} isActive={activeNav === item.id} onClick={() => onNavChange(item.id)} />
          ))}

          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2 mt-5">Account</p>
          {navAccount.map((item) => (
            <NavButton key={item.id} item={item} isActive={activeNav === item.id} onClick={() => onNavChange(item.id)} />
          ))}
        </nav>

        {/* User section */}
        <div className="px-3 py-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-3">
            <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center text-sm font-bold">
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userName}</p>
              <p className="text-[10px] text-gray-500">{userEmail || 'No email'}</p>
            </div>
            <LogOut size={16} className="text-gray-500 cursor-pointer hover:text-gray-300" onClick={onLogout} />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-6 py-4 bg-[#0f1629]/80 backdrop-blur border-b border-white/5">
          <h2 className="text-xl font-bold">{topBarTitles[activeNav] || 'Dashboard'}</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search bookings, routes..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="bg-[#1a2236] border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-300 placeholder-gray-500 w-72 focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>
            <NotificationPanel storageKey="innbus_user_notifications" />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default UserLayout;