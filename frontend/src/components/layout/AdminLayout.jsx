import {
  LayoutDashboard,
  Users,
  Ticket,
  BarChart3,
  Search,
  LogOut,
  ArrowLeftRight,
  ShieldCheck,
  MapPin,
  ChevronDown,
} from 'lucide-react';
import NotificationPanel from '../common/NotificationPanel';
import InnBusLogo from '../../assets/InnBusLogo.svg';


const navMain = [
  { id: 'overview', label: 'Overview', sub: 'Dashboard stats', icon: LayoutDashboard },
  { id: 'bookings', label: 'Bookings', sub: 'Manage all bookings', icon: Ticket },
  { id: 'routes', label: 'Routes', sub: 'Manage routes', icon: MapPin },
];

const navReports = [
  { id: 'analytics', label: 'Analytics', sub: 'View reports', icon: BarChart3 },
  { id: 'users', label: 'Users', sub: 'Manage users', icon: Users },
];

const topBarTitles = {
  overview: 'Overview',
  bookings: 'Bookings',
  routes: 'Routes',
  analytics: 'Analytics',
  users: 'Users',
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

const AdminLayout = ({ activeNav, onNavChange, searchQuery, onSearchChange, onLogout, children }) => {
  return (
    <div className="flex min-h-screen bg-[#0b1120] text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0f1629] flex flex-col border-r border-white/5 shrink-0">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/5">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                      <img src={InnBusLogo} alt="InnBus Logo" className="w-9 h-9 object-contain" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-yellow-500">Linda's InnBus</h1>
            <p className="text-[11px] text-purple-400 font-semibold">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">Admin Menu</p>
          {navMain.map((item) => (
            <NavButton key={item.id} item={item} isActive={activeNav === item.id} onClick={() => onNavChange(item.id)} />
          ))}

          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2 mt-5">Reports</p>
          {navReports.map((item) => (
            <NavButton key={item.id} item={item} isActive={activeNav === item.id} onClick={() => onNavChange(item.id)} />
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-3">
            <div className="w-9 h-9 rounded-full bg-purple-600 flex items-center justify-center">
              <ShieldCheck size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">Admin</p>
              <p className="text-[10px] text-purple-400">Administrator</p>
            </div>
            <LogOut size={16} className="text-gray-500 cursor-pointer hover:text-gray-300" onClick={onLogout} />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-6 py-4 bg-[#0f1629]/80 backdrop-blur border-b border-white/5">
          <h2 className="text-xl font-bold">{topBarTitles[activeNav] || 'Overview'}</h2>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search bookings, users..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="bg-[#1a2236] border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-300 placeholder-gray-500 w-64 focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>
            <NotificationPanel storageKey="innbus_admin_notifications" />
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-xs font-bold">S</div>
              <span className="text-sm text-gray-300">System Administrator</span>
              <ChevronDown size={14} className="text-gray-500" />
            </div>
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

export default AdminLayout;
