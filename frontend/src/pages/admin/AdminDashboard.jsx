import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CalendarDays,
  CreditCard,
  Bus,
  Trash2,
  FileText,
  CheckCircle,
  XCircle,
  Pencil,
  Save,
  X,
} from 'lucide-react';

import LineChart from '../../components/charts/LineChart';
import PieChart from '../../components/charts/PieChart';
import AdminLayout from '../../components/layout/AdminLayout';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('innbus_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const saved = localStorage.getItem('innbus_bookings');
      setBookings(saved ? JSON.parse(saved) : []);
      const savedUsers = localStorage.getItem('innbus_registered_users');
      setRegisteredUsers(savedUsers ? JSON.parse(savedUsers) : []);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const [registeredUsers, setRegisteredUsers] = useState(() => {
    const saved = localStorage.getItem('innbus_registered_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [editingUserIdx, setEditingUserIdx] = useState(null);
  const [editUserForm, setEditUserForm] = useState({ fullname: '', username: '' });

  const handleStartEditUser = (idx) => {
    const user = registeredUsers[idx];
    setEditingUserIdx(idx);
    setEditUserForm({ fullname: user.fullname || '', username: user.username || '' });
  };

  const handleCancelEditUser = () => {
    setEditingUserIdx(null);
    setEditUserForm({ fullname: '', username: '' });
  };

  const handleSaveUser = (idx) => {
    if (!editUserForm.fullname.trim() || !editUserForm.username.trim()) return;

    // Check for duplicate username (excluding current user)
    const duplicate = registeredUsers.some((u, i) => i !== idx && u.username === editUserForm.username.trim());
    if (duplicate) {
      alert('Username already taken by another user.');
      return;
    }

    const oldUser = registeredUsers[idx];
    const updated = [...registeredUsers];
    updated[idx] = { ...updated[idx], fullname: editUserForm.fullname.trim(), username: editUserForm.username.trim() };
    setRegisteredUsers(updated);
    localStorage.setItem('innbus_registered_users', JSON.stringify(updated));

    // Also update innbus_user if the currently logged-in user was edited
    const loggedIn = JSON.parse(localStorage.getItem('innbus_user') || '{}');
    if (loggedIn.username === oldUser.username) {
      localStorage.setItem('innbus_user', JSON.stringify({ ...loggedIn, fullname: editUserForm.fullname.trim(), username: editUserForm.username.trim() }));
    }

    setEditingUserIdx(null);
    setEditUserForm({ fullname: '', username: '' });
  };

  const handleDeleteUser = (idx) => {
    const user = registeredUsers[idx];
    if (!confirm(`Are you sure you want to delete user "${user.fullname || user.username}"?`)) return;

    const updated = registeredUsers.filter((_, i) => i !== idx);
    setRegisteredUsers(updated);
    localStorage.setItem('innbus_registered_users', JSON.stringify(updated));
    if (editingUserIdx === idx) handleCancelEditUser();
  };

  const handleGenerateReport = () => {
    const reportDate = new Date().toLocaleString();
    const reportContent = `
========================================
   LINDA'S INNBUS - SYSTEM REPORT
   Generated: ${reportDate}
========================================

BOOKING SUMMARY
  Total Bookings: ${bookings.length}
  Total Revenue: P${totalRevenue.toLocaleString()}
  Average per Booking: P${bookings.length > 0 ? Math.round(totalRevenue / bookings.length).toLocaleString() : '0'}
  Total Passengers: ${bookings.reduce((s, b) => s + (parseInt(b.passengers) || 0), 0)}

ROUTE BREAKDOWN
${Object.entries(routeCounts).sort((a, b) => b[1] - a[1]).map(([route, count]) => `  ${route}: ${count} booking(s)`).join('\n') || '  No bookings yet'}

REGISTERED USERS: ${registeredUsers.length}

BOOKING DETAILS
${bookings.map((b, i) => `  ${i + 1}. ${b.bookId} | ${b.passengerName || 'N/A'} | ${b.from} > ${b.to} | ${b.travelDate} ${b.departureTime} | P${(b.totalAmount || 0).toLocaleString()} | ${b.status || 'Confirmed'}`).join('\n') || '  No bookings'}
========================================
`;
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `InnBus_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleStatus = (index) => {
    const updated = [...bookings];
    const current = updated[index].status || 'Confirmed';
    updated[index].status = current === 'Confirmed' ? 'Cancelled' : 'Confirmed';
    setBookings(updated);
    localStorage.setItem('innbus_bookings', JSON.stringify(updated));

    // Notify user of status change
    const b = updated[index];
    const userNotifs = JSON.parse(localStorage.getItem('innbus_user_notifications') || '[]');
    userNotifs.unshift({
      id: Date.now(),
      type: b.status === 'Cancelled' ? 'booking_deleted' : 'booking_confirmed',
      title: b.status === 'Cancelled' ? 'Booking Cancelled' : 'Booking Restored',
      message: `Your booking ${b.bookId} (${b.from} \u2192 ${b.to} on ${b.travelDate}) has been ${b.status === 'Cancelled' ? 'cancelled' : 'restored'} by the administrator.`,
      time: new Date().toISOString(),
      read: false,
    });
    localStorage.setItem('innbus_user_notifications', JSON.stringify(userNotifs));
  };

  const handleDeleteBooking = (index) => {
    const deletedBooking = bookings[index];
    const updated = bookings.filter((_, i) => i !== index);
    setBookings(updated);
    localStorage.setItem('innbus_bookings', JSON.stringify(updated));

    // Notify user that their booking was cancelled by admin
    if (deletedBooking) {
      const userNotifs = JSON.parse(localStorage.getItem('innbus_user_notifications') || '[]');
      userNotifs.unshift({
        id: Date.now(),
        type: 'booking_deleted',
        title: 'Booking Cancelled',
        message: `Your booking ${deletedBooking.bookId} (${deletedBooking.from} \u2192 ${deletedBooking.to} on ${deletedBooking.travelDate}) has been cancelled by the administrator.`,
        time: new Date().toISOString(),
        read: false,
      });
      localStorage.setItem('innbus_user_notifications', JSON.stringify(userNotifs));
    }
  };

  // Monthly revenue data computed from real bookings
  const allMonthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const currentMonth = now.getMonth();
  const monthlyRevenue = {};
  bookings.forEach((b) => {
    const d = new Date(b.bookedAt);
    if (d.getFullYear() === now.getFullYear()) {
      const m = d.getMonth();
      monthlyRevenue[m] = (monthlyRevenue[m] || 0) + (b.totalAmount || 0);
    }
  });
  // Show last 6 months up to current month
  const startMonth = Math.max(0, currentMonth - 5);
  const monthLabels = [];
  const monthlyData = [];
  for (let m = startMonth; m <= currentMonth; m++) {
    monthLabels.push(allMonthNames[m]);
    monthlyData.push(monthlyRevenue[m] || 0);
  }

  // Route distribution for pie chart
  const routeCounts = bookings.reduce((acc, b) => {
    const route = `${b.from} → ${b.to}`;
    acc[route] = (acc[route] || 0) + 1;
    return acc;
  }, {});
  const pieColors = ['#818cf8', '#f59e0b', '#ec4899', '#10b981', '#f97316'];
  const routeEntries = Object.entries(routeCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const pieSlices = routeEntries.length > 0
    ? routeEntries.map(([name, count], i) => ({ name, value: count, color: pieColors[i % pieColors.length] }))
    : [
        { name: 'Manila → Baguio', value: 35, color: '#818cf8' },
        { name: 'La Union → Baguio', value: 20, color: '#f59e0b' },
        { name: 'Manila → Tarlac', value: 16, color: '#ec4899' },
        { name: 'Pangasinan → Manila', value: 29, color: '#10b981' },
      ];

  const stats = [
    { label: 'Total Bookings', value: String(bookings.length), sub: 'All time bookings', color: 'from-indigo-600 to-purple-500', icon: CalendarDays },
    { label: 'Total Revenue', value: `\u20b1${totalRevenue.toLocaleString()}`, sub: 'Total earnings', color: 'from-emerald-500 to-green-400', icon: CreditCard },
    { label: 'Total Users', value: String(registeredUsers.length), sub: 'Registered users', color: 'from-orange-500 to-amber-400', icon: Users },
    { label: 'Active Routes', value: '5', sub: 'Available routes', color: 'from-red-500 to-orange-400', icon: Bus },
  ];

  return (
    <AdminLayout
      activeNav={activeNav}
      onNavChange={setActiveNav}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onLogout={() => navigate('/admin')}
    >
          {/* === OVERVIEW === */}
          {activeNav === 'overview' && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold mb-1">Admin Dashboard</h3>
                  <p className="text-gray-500 text-sm">Manage your bus booking system</p>
                </div>
                <button onClick={handleGenerateReport} className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-semibold text-sm px-5 py-2.5 rounded-lg cursor-pointer hover:opacity-90 transition-opacity">
                  <FileText size={16} />
                  Generate Report
                </button>
              </div>

              {/* System Overview */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold mb-3">System Overview</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {stats.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                      <div key={i} className={`bg-gradient-to-br ${stat.color} rounded-xl p-5 relative overflow-hidden`}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[12px] font-medium text-white/80">{stat.label}</p>
                          <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
                            <Icon size={14} />
                          </div>
                        </div>
                        <p className="text-3xl font-extrabold">{stat.value}</p>
                        <p className="text-[11px] text-white/60 mt-1">{stat.sub}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Monthly Revenue Chart */}
                <div className="bg-[#111827] rounded-2xl border border-white/5 p-6">
                  <h4 className="text-base font-bold mb-4">Monthly Revenue</h4>
                  <div className="h-52">
                    <LineChart data={monthlyData} labels={monthLabels} />
                  </div>
                </div>

                {/* Popular Routes Pie */}
                <div className="bg-[#111827] rounded-2xl border border-white/5 p-6">
                  <h4 className="text-base font-bold mb-4">Popular Routes</h4>
                  <div className="flex items-center gap-4">
                    <div className="w-52 h-52">
                      <PieChart slices={pieSlices} />
                    </div>
                    <div className="flex-1 space-y-2.5">
                      {pieSlices.map((s, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: s.color }}></div>
                          <p className="text-xs text-gray-400 truncate">{s.name}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* === BOOKINGS === */}
          {activeNav === 'bookings' && (() => {
            const q = searchQuery.toLowerCase();
            const filtered = q
              ? bookings.map((b, i) => ({ ...b, _idx: i })).filter((b) =>
                  (b.bookId || '').toLowerCase().includes(q) ||
                  (b.from || '').toLowerCase().includes(q) ||
                  (b.to || '').toLowerCase().includes(q) ||
                  (b.passengerName || '').toLowerCase().includes(q) ||
                  (b.travelDate || '').toLowerCase().includes(q)
                )
              : bookings.map((b, i) => ({ ...b, _idx: i }));
            return (
            <div>
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-1">All Bookings</h3>
                <p className="text-gray-500 text-sm">Manage and monitor all bus reservations{q ? ` — ${filtered.length} result${filtered.length !== 1 ? 's' : ''}` : ''}</p>
              </div>

              {filtered.length === 0 ? (
                <div className="bg-[#111827] rounded-2xl border border-white/5 p-12 text-center">
                  <Ticket size={40} className="text-gray-600 mx-auto mb-3" />
                  <p className="text-lg font-semibold text-gray-400">{q ? 'No matching bookings' : 'No bookings found'}</p>
                  <p className="text-sm text-gray-600 mt-1">{q ? 'Try a different search term' : 'Bookings will appear here when users make reservations'}</p>
                </div>
              ) : (
                <div className="bg-[#111827] rounded-2xl border border-white/5 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/5">
                        <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Book ID</th>
                        <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Passenger</th>
                        <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Route</th>
                        <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Date</th>
                        <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Seats</th>
                        <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Amount</th>
                        <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Status</th>
                        <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((b) => {
                        const status = b.status || 'Confirmed';
                        const isConfirmed = status === 'Confirmed';
                        return (
                        <tr key={b._idx} className="border-b border-white/5 hover:bg-white/[0.02]">
                          <td className="px-5 py-3 text-cyan-400 font-medium text-xs">{b.bookId}</td>
                          <td className="px-5 py-3 text-gray-300">{b.passengerName || 'N/A'}</td>
                          <td className="px-5 py-3 text-gray-300">{b.from} → {b.to}</td>
                          <td className="px-5 py-3 text-gray-400 text-xs">{b.travelDate} {b.departureTime}</td>
                          <td className="px-5 py-3 text-gray-300">{b.seatNumbers}</td>
                          <td className="px-5 py-3 text-gray-200 font-semibold">₱{(b.totalAmount || 0).toLocaleString()}</td>
                          <td className="px-5 py-3">
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${isConfirmed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{status}</span>
                          </td>
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleToggleStatus(b._idx)}
                                className={`cursor-pointer p-1 rounded transition-colors ${isConfirmed ? 'text-orange-400 hover:text-orange-300 hover:bg-orange-500/10' : 'text-green-400 hover:text-green-300 hover:bg-green-500/10'}`}
                                title={isConfirmed ? 'Cancel booking' : 'Restore booking'}
                              >
                                {isConfirmed ? <XCircle size={15} /> : <CheckCircle size={15} />}
                              </button>
                              <button
                                onClick={() => handleDeleteBooking(b._idx)}
                                className="text-red-400 hover:text-red-300 cursor-pointer p-1 rounded hover:bg-red-500/10 transition-colors"
                                title="Delete booking"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            );
          })()}

          {/* === ROUTES === */}
          {activeNav === 'routes' && (
            <div>
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-1">Route Management</h3>
                <p className="text-gray-500 text-sm">Manage bus routes and schedules</p>
              </div>
              <div className="bg-[#111827] rounded-2xl border border-white/5 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Route</th>
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Distance</th>
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Base Fare</th>
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { from: 'Manila', to: 'Baguio', dist: '250 km', fare: '₱700' },
                      { from: 'Manila', to: 'La Union', dist: '230 km', fare: '₱600' },
                      { from: 'La Union', to: 'Baguio', dist: '60 km', fare: '₱400' },
                      { from: 'Manila', to: 'Pangasinan', dist: '170 km', fare: '₱500' },
                      { from: 'Manila', to: 'Tarlac', dist: '120 km', fare: '₱400' },
                    ].map((r, i) => (
                      <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02]">
                        <td className="px-5 py-3 text-gray-200 font-medium">{r.from} → {r.to}</td>
                        <td className="px-5 py-3 text-gray-400">{r.dist}</td>
                        <td className="px-5 py-3 text-gray-200 font-semibold">{r.fare}</td>
                        <td className="px-5 py-3">
                          <span className="text-[10px] font-bold bg-green-500/20 text-green-400 px-2.5 py-0.5 rounded-full">Active</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* === ANALYTICS === */}
          {activeNav === 'analytics' && (
            <div>
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-1">Analytics</h3>
                <p className="text-gray-500 text-sm">System analytics and booking data</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#111827] rounded-2xl border border-white/5 p-6">
                  <h4 className="text-sm font-bold text-gray-300 mb-4">Booking Summary</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <p className="text-sm text-gray-400">Total Bookings</p>
                      <p className="text-sm font-semibold text-gray-200">{bookings.length}</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-gray-400">Total Revenue</p>
                      <p className="text-sm font-semibold text-cyan-400">₱{totalRevenue.toLocaleString()}</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-gray-400">Avg. per Booking</p>
                      <p className="text-sm font-semibold text-gray-200">₱{bookings.length > 0 ? Math.round(totalRevenue / bookings.length).toLocaleString() : '0'}</p>
                    </div>
                    <div className="flex justify-between">
                      <p className="text-sm text-gray-400">Total Passengers</p>
                      <p className="text-sm font-semibold text-gray-200">{bookings.reduce((sum, b) => sum + (parseInt(b.passengers) || 0), 0)}</p>
                    </div>
                  </div>
                </div>
                <div className="bg-[#111827] rounded-2xl border border-white/5 p-6">
                  <h4 className="text-sm font-bold text-gray-300 mb-4">Popular Routes</h4>
                  {bookings.length === 0 ? (
                    <p className="text-sm text-gray-600">No data available yet</p>
                  ) : (
                    <div className="space-y-3">
                      {Object.entries(routeCounts)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 5)
                        .map(([route, count], i) => (
                          <div key={i} className="flex justify-between">
                            <p className="text-sm text-gray-400">{route}</p>
                            <p className="text-sm font-semibold text-gray-200">{count} trips</p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* === USERS === */}
          {activeNav === 'users' && (() => {
            const q = searchQuery.toLowerCase();
            const filteredUsers = q
              ? registeredUsers.filter((u) =>
                  (u.fullname || '').toLowerCase().includes(q) ||
                  (u.username || '').toLowerCase().includes(q) ||
                  (u.email || '').toLowerCase().includes(q)
                )
              : registeredUsers;
            return (
            <div>
              <div className="mb-6">
                <h3 className="text-xl font-bold mb-1">User Management</h3>
                <p className="text-gray-500 text-sm">View and manage registered users{q ? ` — ${filteredUsers.length} result${filteredUsers.length !== 1 ? 's' : ''}` : ''}</p>
              </div>
              {filteredUsers.length === 0 ? (
                <div className="bg-[#111827] rounded-2xl border border-white/5 p-12 text-center">
                  <Users size={40} className="text-gray-600 mx-auto mb-3" />
                  <p className="text-lg font-semibold text-gray-400">{q ? 'No matching users' : 'No registered users yet'}</p>
                  <p className="text-sm text-gray-600 mt-1">{q ? 'Try a different search term' : 'Users will appear here when they sign up'}</p>
                </div>
              ) : (
              <div className="bg-[#111827] rounded-2xl border border-white/5 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Full Name</th>
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Username</th>
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Joined</th>
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Status</th>
                      <th className="text-left px-5 py-3 text-[11px] text-gray-500 uppercase tracking-wider font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => {
                      const realIdx = registeredUsers.indexOf(u);
                      const isEditing = editingUserIdx === realIdx;
                      return (
                    <tr key={realIdx} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="px-5 py-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editUserForm.fullname}
                            onChange={(e) => setEditUserForm({ ...editUserForm, fullname: e.target.value })}
                            className="bg-[#1a2236] border border-purple-500/50 rounded-lg px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500 w-full"
                          />
                        ) : (
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold">{(u.fullname || u.username || '?').charAt(0).toUpperCase()}</div>
                            <span className="text-gray-200 font-medium">{u.fullname || u.username}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editUserForm.username}
                            onChange={(e) => setEditUserForm({ ...editUserForm, username: e.target.value })}
                            className="bg-[#1a2236] border border-purple-500/50 rounded-lg px-3 py-1.5 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-500 w-full"
                          />
                        ) : (
                          <span className="text-gray-400">{u.username}</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-gray-400 text-xs">{u.joinedAt ? new Date(u.joinedAt).toLocaleDateString() : 'N/A'}</td>
                      <td className="px-5 py-3">
                        <span className="text-[10px] font-bold bg-green-500/20 text-green-400 px-2.5 py-0.5 rounded-full">Active</span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-1">
                          {isEditing ? (
                            <>
                              <button onClick={() => handleSaveUser(realIdx)} className="text-green-400 hover:text-green-300 cursor-pointer p-1 rounded hover:bg-green-500/10 transition-colors" title="Save changes">
                                <Save size={15} />
                              </button>
                              <button onClick={handleCancelEditUser} className="text-gray-400 hover:text-gray-300 cursor-pointer p-1 rounded hover:bg-white/5 transition-colors" title="Cancel">
                                <X size={15} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button onClick={() => handleStartEditUser(realIdx)} className="text-purple-400 hover:text-purple-300 cursor-pointer p-1 rounded hover:bg-purple-500/10 transition-colors" title="Edit user">
                                <Pencil size={15} />
                              </button>
                              <button onClick={() => handleDeleteUser(realIdx)} className="text-red-400 hover:text-red-300 cursor-pointer p-1 rounded hover:bg-red-500/10 transition-colors" title="Delete user">
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              )}
            </div>
            );
          })()}
    </AdminLayout>
  );
};

export default AdminDashboard;
