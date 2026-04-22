import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import {
  Bus,
  Clock,
  ChevronDown,
  CalendarDays,
  CreditCard,
  Star,
  XCircle,
  MapPin,
  ArrowLeftRight,
  ClipboardList,
} from 'lucide-react';

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const [currentUser] = useState(() => {
    const saved = localStorage.getItem('innbus_user');
    return saved ? JSON.parse(saved) : { fullname: 'Guest', username: 'guest', email: '' };
  });

  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('innbus_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  const [profileForm, setProfileForm] = useState({
    fullname: currentUser.fullname || currentUser.username || 'Guest',
    email: currentUser.email || '',
  });
  const [profileEditing, setProfileEditing] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('innbus_user_settings');
    return saved ? JSON.parse(saved) : { emailNotif: true, smsNotif: false, visibility: 'Public' };
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('innbus_user');
    sessionStorage.removeItem('token');
    navigate('/');
  };

  const handleSaveProfile = () => {
    const updatedUser = { ...currentUser, fullname: profileForm.fullname, email: profileForm.email };
    localStorage.setItem('innbus_user', JSON.stringify(updatedUser));
    setProfileEditing(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleSaveSettings = () => {
    localStorage.setItem('innbus_user_settings', JSON.stringify(settings));
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const notifications = (() => {
    const saved = localStorage.getItem('innbus_user_notifications');
    return saved ? JSON.parse(saved) : [];
  })();

  useEffect(() => {
    const interval = setInterval(() => {
      const saved = localStorage.getItem('innbus_bookings');
      setBookings(saved ? JSON.parse(saved) : []);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const totalSpent = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const upcomingTrips = bookings.filter((b) => new Date(b.travelDate) >= new Date()).length;
  const cancelledCount = notifications.filter((n) => n.type === 'booking_deleted').length;
  const loyaltyPoints = bookings.length * 50;
  const savedRoutesSet = new Set(bookings.map((b) => `${b.from}-${b.to}`));

  const userName = profileForm.fullname || currentUser.username || 'Guest';
  const userInitial = userName.charAt(0).toUpperCase();

  const [bookingForm, setBookingForm] = useState({
    from: '',
    to: '',
    travelDate: '',
    seatType: 'Regular',
    departureTime: '',
    passengers: '1',
    busType: 'Regular',
    tripType: 'One way',
    specialRequests: '',
    contactNumber: '',
    emergencyContact: '',
    passengerName: '',
  });

  const handleBookingChange = (field, value) => {
    setBookingForm((prev) => ({ ...prev, [field]: value }));
  };

  const generateBookId = () =>
    `RCP-${String(Math.floor(Math.random() * 999999)).padStart(6, '0')}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const generateSeatNumbers = (count) => {
    const seats = [];
    for (let i = 0; i < count; i++) {
      seats.push(`S${Math.floor(Math.random() * 40) + 1}`);
    }
    return [...new Set(seats)].slice(0, count).join(', ');
  };

  const [formErrors, setFormErrors] = useState({});

  const requiredFields = [
    { key: 'passengerName', label: 'Passenger Name' },
    { key: 'from', label: 'Origin' },
    { key: 'to', label: 'Destination' },
    { key: 'travelDate', label: 'Travel Date' },
    { key: 'departureTime', label: 'Departure Time' },
    { key: 'passengers', label: 'No. of Passengers' },
    { key: 'contactNumber', label: 'Contact Number' },
    { key: 'emergencyContact', label: 'Emergency Contact' },
  ];

  const validateForm = () => {
    const errors = {};
    requiredFields.forEach(({ key, label }) => {
      if (!bookingForm[key] || !bookingForm[key].trim()) {
        errors[key] = `${label} is required`;
      }
    });
    if (bookingForm.from && bookingForm.to && bookingForm.from === bookingForm.to) {
      errors.to = 'Destination must be different from Origin';
    }
    if (bookingForm.travelDate && new Date(bookingForm.travelDate) < new Date(new Date().toDateString())) {
      errors.travelDate = 'Travel date cannot be in the past';
    }
    if (bookingForm.passengers && (parseInt(bookingForm.passengers) < 1 || isNaN(parseInt(bookingForm.passengers)))) {
      errors.passengers = 'At least 1 passenger is required';
    }
    return errors;
  };

  const isFormValid = () => {
    return requiredFields.every(({ key }) => bookingForm[key] && bookingForm[key].trim()) &&
      bookingForm.from !== bookingForm.to &&
      new Date(bookingForm.travelDate) >= new Date(new Date().toDateString()) &&
      parseInt(bookingForm.passengers) >= 1;
  };

  const handleConfirmBooking = () => {
    const errors = validateForm();
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const baseFare = 400;
    const seats = parseInt(bookingForm.passengers) || 1;
    const totalAmount = baseFare * seats;
    const bookId = generateBookId();
    const seatNumbers = generateSeatNumbers(seats);

    const newBooking = {
      ...bookingForm,
      bookId,
      seatNumbers,
      totalAmount,
      bookedAt: new Date().toISOString(),
    };

    const updated = [newBooking, ...bookings];
    setBookings(updated);
    localStorage.setItem('innbus_bookings', JSON.stringify(updated));

    // Add user notification
    const userNotifs = JSON.parse(localStorage.getItem('innbus_user_notifications') || '[]');
    userNotifs.unshift({
      id: Date.now(),
      type: 'booking_confirmed',
      title: 'Booking Confirmed',
      message: `Your booking ${bookId} from ${bookingForm.from} to ${bookingForm.to} on ${bookingForm.travelDate} has been confirmed.`,
      time: new Date().toISOString(),
      read: false,
    });
    localStorage.setItem('innbus_user_notifications', JSON.stringify(userNotifs));
    setNotifications(userNotifs);

    // Add admin notification
    const adminNotifs = JSON.parse(localStorage.getItem('innbus_admin_notifications') || '[]');
    adminNotifs.unshift({
      id: Date.now() + 1,
      type: 'new_booking',
      title: 'New Booking Received',
      message: `${bookingForm.passengerName || 'A user'} booked ${bookId} — ${bookingForm.from} to ${bookingForm.to} on ${bookingForm.travelDate} (${seats} seat${seats > 1 ? 's' : ''}, ₱${totalAmount.toLocaleString()}).`,
      time: new Date().toISOString(),
      read: false,
    });
    localStorage.setItem('innbus_admin_notifications', JSON.stringify(adminNotifs));

    navigate('/receipt', { state: bookingForm });
  };

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const stats = [
    { label: 'Total Bookings', value: String(bookings.length), sub: 'All-time bookings', color: 'from-blue-600 to-blue-400', icon: CalendarDays },
    { label: 'Total Spent', value: `₱${totalSpent.toLocaleString()}`, sub: 'All expenses', color: 'from-orange-500 to-orange-400', icon: CreditCard },
    { label: 'Upcoming Trips', value: upcomingTrips > 0 ? String(upcomingTrips) : 'None', sub: 'Scheduled trips', color: 'from-emerald-500 to-emerald-400', icon: Bus },
    { label: 'Cancelled Bookings', value: String(cancelledCount), sub: 'All-time cancels', color: 'from-red-500 to-red-400', icon: XCircle },
    { label: 'Loyalty Points', value: String(loyaltyPoints), sub: 'Reward points', color: 'from-teal-500 to-teal-400', icon: Star },
    { label: 'Saved Routes', value: String(savedRoutesSet.size), sub: 'Unique routes', color: 'from-green-500 to-green-400', icon: MapPin },
  ];

  return (
    <UserLayout
      activeNav={activeNav}
      onNavChange={setActiveNav}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      userName={userName}
      userInitial={userInitial}
      userEmail={profileForm.email}
      onLogout={handleLogout}
    >
          {/* Welcome */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold">
                Welcome back, <span className="text-purple-400">{userName}</span>
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                {activeNav === 'bookings'
                  ? 'Book your next bus trip with ease and comfort'
                  : 'Manage your bus bookings and reservations'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-500 text-xs">Today's Date</p>
              <p className="text-sm font-medium text-gray-300">{formattedDate}</p>
            </div>
          </div>

          {/* === MY BOOKINGS SCREEN === */}
          {activeNav === 'bookings' && (() => {
            const q = searchQuery.toLowerCase();
            const filtered = q
              ? bookings.filter((b) =>
                  (b.bookId || '').toLowerCase().includes(q) ||
                  (b.from || '').toLowerCase().includes(q) ||
                  (b.to || '').toLowerCase().includes(q) ||
                  (b.passengerName || '').toLowerCase().includes(q) ||
                  (b.travelDate || '').toLowerCase().includes(q)
                )
              : bookings;
            return (
            <div>
              <h3 className="text-xl font-bold mb-1">My Bookings</h3>
              <p className="text-gray-500 text-sm mb-6">View and manage all your bus bookings{q ? ` — showing ${filtered.length} result${filtered.length !== 1 ? 's' : ''}` : ''}</p>

              {filtered.length === 0 ? (
                <div className="bg-[#111827] rounded-2xl border border-white/5 p-12 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-[#1a2236] flex items-center justify-center mb-4">
                    <ClipboardList size={32} className="text-gray-500" />
                  </div>
                  <p className="text-lg font-semibold text-gray-300">{q ? 'No matching bookings' : 'No bookings yet'}</p>
                  <p className="text-sm text-gray-500 mt-1">{q ? 'Try a different search term' : 'Your booking history will appear here'}</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {filtered.map((b, i) => (
                    <div key={i} className="bg-[#111827] rounded-2xl border border-white/5 p-5">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                          <p className="text-sm font-bold text-cyan-400">{b.bookId}</p>
                        </div>
                        <span className="text-[11px] font-bold bg-green-500/20 text-green-400 px-3 py-1 rounded-full">Confirmed</span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Route</p>
                          <p className="text-sm font-medium text-gray-200">{b.from} → {b.to}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Travel Date</p>
                          <p className="text-sm font-medium text-gray-200">{b.travelDate} at {b.departureTime}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Seat Numbers</p>
                          <p className="text-sm font-medium text-gray-200">{b.seatNumbers}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Total Amount</p>
                          <p className="text-sm font-bold text-cyan-400">₱{b.totalAmount.toLocaleString()}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Passenger</p>
                          <p className="text-sm font-medium text-gray-200">{b.passengerName || 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Bus Type</p>
                          <p className="text-sm font-medium text-gray-200">{b.busType}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Passengers</p>
                          <p className="text-sm font-medium text-gray-200">{b.passengers}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-0.5">Booked At</p>
                          <p className="text-sm font-medium text-gray-200">{new Date(b.bookedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            );
          })()}

          {/* === PROFILE SCREEN === */}
          {activeNav === 'profile' && (
            <div>
              <h3 className="text-xl font-bold mb-1">Profile</h3>
              <p className="text-gray-500 text-sm mb-6">Manage your personal information</p>

              {profileSaved && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3 mb-4 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <p className="text-sm text-green-400">Profile saved successfully!</p>
                </div>
              )}

              {/* Personal Information */}
              <div className="bg-[#111827] rounded-2xl border border-white/5 p-6 mb-6">
                <h4 className="text-lg font-bold mb-5">Personal Information</h4>

                <div className="mb-4">
                  <label className="text-sm text-gray-400 block mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={profileForm.fullname}
                    onChange={(e) => setProfileForm({ ...profileForm, fullname: e.target.value })}
                    disabled={!profileEditing}
                    className={`w-full bg-[#1a2236] border border-white/10 rounded-lg px-4 py-3 text-sm text-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500 ${!profileEditing ? 'opacity-60' : ''}`}
                  />
                </div>

                <div className="mb-5">
                  <label className="text-sm text-gray-400 block mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    disabled={!profileEditing}
                    className={`w-full bg-[#1a2236] border border-white/10 rounded-lg px-4 py-3 text-sm text-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500 ${!profileEditing ? 'opacity-60' : ''}`}
                  />
                </div>

                <div className="flex items-center gap-3">
                  {!profileEditing ? (
                    <button onClick={() => setProfileEditing(true)} className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer transition-colors">
                      Edit Profile
                    </button>
                  ) : (
                    <>
                      <button onClick={handleSaveProfile} className="bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer transition-colors">
                        Save Profile
                      </button>
                      <button onClick={() => { setProfileEditing(false); setProfileForm({ fullname: currentUser.fullname || currentUser.username || 'Guest', email: currentUser.email || '' }); }} className="bg-[#1a2236] border border-white/10 text-gray-300 text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer hover:border-white/20 transition-colors">
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Account Stats */}
              <div className="bg-[#111827] rounded-2xl border border-white/5 p-6">
                <h4 className="text-lg font-bold mb-4">Account Stats</h4>
                <div className="flex flex-col gap-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">Member Since</p>
                    <p className="text-sm font-medium text-gray-200">{bookings.length > 0 ? new Date(bookings[bookings.length - 1].bookedAt).toLocaleDateString() : 'N/A'}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">Total Bookings</p>
                    <p className="text-sm font-medium text-gray-200">{bookings.length}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">Total Spent</p>
                    <p className="text-sm font-medium text-cyan-400">₱{totalSpent.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-400">Account Status</p>
                    <span className="text-xs font-semibold bg-green-500/20 text-green-400 px-3 py-1 rounded-full">Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* === SETTINGS SCREEN === */}
          {activeNav === 'settings' && (
            <div>
              <h3 className="text-xl font-bold mb-1">Settings</h3>
              <p className="text-gray-500 text-sm mb-6">Manage your account settings and preferences</p>

              {settingsSaved && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3 mb-4 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <p className="text-sm text-green-400">Settings saved successfully!</p>
                </div>
              )}

              <div className="bg-[#111827] rounded-2xl border border-white/5 p-6">
                {/* Notifications */}
                <h4 className="text-lg font-bold mb-4">Notifications</h4>

                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-gray-300">Email Notifications</p>
                  <input
                    type="checkbox"
                    checked={settings.emailNotif}
                    onChange={(e) => setSettings({ ...settings, emailNotif: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between mb-6">
                  <p className="text-sm text-gray-300">SMS Notifications</p>
                  <input
                    type="checkbox"
                    checked={settings.smsNotif}
                    onChange={(e) => setSettings({ ...settings, smsNotif: e.target.checked })}
                    className="w-4 h-4 accent-purple-600 cursor-pointer"
                  />
                </div>

                {/* Privacy */}
                <h4 className="text-lg font-bold mb-4">Privacy</h4>

                <div className="flex items-center justify-between mb-6">
                  <p className="text-sm text-gray-300">Profile Visibility</p>
                  <select
                    value={settings.visibility}
                    onChange={(e) => setSettings({ ...settings, visibility: e.target.value })}
                    className="bg-[#1a2236] border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-300 appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer pr-8"
                  >
                    <option>Public</option>
                    <option>Private</option>
                  </select>
                </div>

                <button onClick={handleSaveSettings} className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer transition-colors">
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {/* === DASHBOARD SCREEN === */}
          {activeNav === 'dashboard' && (<>
          {/* Quick Overview - Stat Cards */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">Quick Overview</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={i}
                    className={`bg-gradient-to-br ${stat.color} rounded-xl p-4 relative overflow-hidden`}
                  >
                    <Icon size={16} className="absolute top-3 right-3 opacity-40" />
                    <p className="text-[10px] font-medium text-white/80 mb-1">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-[9px] text-white/60 mt-1">{stat.sub}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Book Your Next Trip */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Book Your Next Trip</h3>
              <button onClick={() => setActiveNav('bookings')} className="text-xs text-purple-400 hover:underline cursor-pointer">View all routes →</button>
            </div>
            <div className="bg-[#111827] rounded-2xl border border-white/5 p-6">
              <div className="flex items-center gap-2 mb-5">
                <Bus size={20} className="text-purple-400" />
                <div>
                  <p className="font-semibold text-sm">Reserve Bus</p>
                  <p className="text-[11px] text-gray-500">Fill in your travel details to reserve</p>
                </div>
              </div>

              {/* Passenger Name */}
              <div className="mb-4">
                <label className="text-xs text-gray-400 block mb-1.5">Passenger Name <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  placeholder="Enter passenger name"
                  value={bookingForm.passengerName}
                  onChange={(e) => handleBookingChange('passengerName', e.target.value)}
                  className={`w-full bg-[#1a2236] border rounded-lg px-4 py-2.5 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-purple-500 ${formErrors.passengerName ? 'border-red-500' : 'border-white/10'}`}
                />
                {formErrors.passengerName && <p className="text-[10px] text-red-400 mt-1">{formErrors.passengerName}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* From */}
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">From <span className="text-red-400">*</span></label>
                  <div className="relative">
                    <select
                      value={bookingForm.from}
                      onChange={(e) => handleBookingChange('from', e.target.value)}
                      className={`w-full bg-[#1a2236] border rounded-lg px-4 py-2.5 text-sm text-gray-300 appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer ${formErrors.from ? 'border-red-500' : 'border-white/10'}`}
                    >
                      <option value="">Select origin</option>
                      <option value="Manila">Manila</option>
                      <option value="La Union">La Union</option>
                      <option value="Baguio">Baguio</option>
                      <option value="Pangasinan">Pangasinan</option>
                      <option value="Tarlac">Tarlac</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                  </div>
                  {formErrors.from && <p className="text-[10px] text-red-400 mt-1">{formErrors.from}</p>}
                </div>
                {/* To */}
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">Destination <span className="text-red-400">*</span></label>
                  <div className="relative">
                    <select
                      value={bookingForm.to}
                      onChange={(e) => handleBookingChange('to', e.target.value)}
                      className={`w-full bg-[#1a2236] border rounded-lg px-4 py-2.5 text-sm text-gray-300 appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer ${formErrors.to ? 'border-red-500' : 'border-white/10'}`}
                    >
                      <option value="">Select destination</option>
                      <option value="Manila">Manila</option>
                      <option value="La Union">La Union</option>
                      <option value="Baguio">Baguio</option>
                      <option value="Pangasinan">Pangasinan</option>
                      <option value="Tarlac">Tarlac</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                  </div>
                  {formErrors.to && <p className="text-[10px] text-red-400 mt-1">{formErrors.to}</p>}
                </div>
                {/* Travel Date */}
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">Travel Date <span className="text-red-400">*</span></label>
                  <input
                    type="date"
                    value={bookingForm.travelDate}
                    onChange={(e) => handleBookingChange('travelDate', e.target.value)}
                    className={`w-full bg-[#1a2236] border rounded-lg px-4 py-2.5 text-sm text-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500 ${formErrors.travelDate ? 'border-red-500' : 'border-white/10'}`}
                  />
                  {formErrors.travelDate && <p className="text-[10px] text-red-400 mt-1">{formErrors.travelDate}</p>}
                </div>
                {/* Seat Type */}
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">Seat Type</label>
                  <input
                    type="text"
                    placeholder="Regular"
                    value={bookingForm.seatType}
                    onChange={(e) => handleBookingChange('seatType', e.target.value)}
                    className="w-full bg-[#1a2236] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>
                {/* Departure Time */}
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">Departure Time <span className="text-red-400">*</span></label>
                  <div className="relative">
                    <select
                      value={bookingForm.departureTime}
                      onChange={(e) => handleBookingChange('departureTime', e.target.value)}
                      className={`w-full bg-[#1a2236] border rounded-lg px-4 py-2.5 text-sm text-gray-300 appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer ${formErrors.departureTime ? 'border-red-500' : 'border-white/10'}`}
                    >
                      <option value="">Select time</option>
                      <option value="04:00">04:00 AM</option>
                      <option value="06:00">06:00 AM</option>
                      <option value="08:00">08:00 AM</option>
                      <option value="10:00">10:00 AM</option>
                      <option value="12:00">12:00 PM</option>
                      <option value="14:00">02:00 PM</option>
                      <option value="16:00">04:00 PM</option>
                      <option value="18:00">06:00 PM</option>
                      <option value="20:00">08:00 PM</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                  </div>
                  {formErrors.departureTime && <p className="text-[10px] text-red-400 mt-1">{formErrors.departureTime}</p>}
                </div>
                {/* Number of Passengers */}
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">No. of Passengers <span className="text-red-400">*</span></label>
                  <input
                    type="number"
                    placeholder="1"
                    min="1"
                    value={bookingForm.passengers}
                    onChange={(e) => handleBookingChange('passengers', e.target.value)}
                    className={`w-full bg-[#1a2236] border rounded-lg px-4 py-2.5 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-purple-500 ${formErrors.passengers ? 'border-red-500' : 'border-white/10'}`}
                  />
                  {formErrors.passengers && <p className="text-[10px] text-red-400 mt-1">{formErrors.passengers}</p>}
                </div>
                {/* Bus Type */}
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">Bus Type</label>
                  <div className="relative">
                    <select
                      value={bookingForm.busType}
                      onChange={(e) => handleBookingChange('busType', e.target.value)}
                      className="w-full bg-[#1a2236] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-gray-300 appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer"
                    >
                      <option value="Regular">Regular</option>
                      <option value="Deluxe">Deluxe</option>
                      <option value="Sleeper">Sleeper</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                  </div>
                </div>
                {/* Trip Type */}
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">Trip Type</label>
                  <div className="relative">
                    <select
                      value={bookingForm.tripType}
                      onChange={(e) => handleBookingChange('tripType', e.target.value)}
                      className="w-full bg-[#1a2236] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-gray-300 appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer"
                    >
                      <option value="One way">One way</option>
                      <option value="Round trip">Round trip</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Special Requests */}
              <div className="mt-4">
                <label className="text-xs text-gray-400 block mb-1.5">Special Requests</label>
                <textarea
                  placeholder="Any special requests or notes"
                  rows={2}
                  value={bookingForm.specialRequests}
                  onChange={(e) => handleBookingChange('specialRequests', e.target.value)}
                  className="w-full bg-[#1a2236] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none"
                />
              </div>

              {/* Contact & Emergency */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">Contact Number <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    placeholder="+63 9XX XXX XXXX"
                    value={bookingForm.contactNumber}
                    onChange={(e) => handleBookingChange('contactNumber', e.target.value)}
                    className={`w-full bg-[#1a2236] border rounded-lg px-4 py-2.5 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-purple-500 ${formErrors.contactNumber ? 'border-red-500' : 'border-white/10'}`}
                  />
                  {formErrors.contactNumber && <p className="text-[10px] text-red-400 mt-1">{formErrors.contactNumber}</p>}
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1.5">Emergency Contact <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    placeholder="+63 9XX XXX XXXX"
                    value={bookingForm.emergencyContact}
                    onChange={(e) => handleBookingChange('emergencyContact', e.target.value)}
                    className={`w-full bg-[#1a2236] border rounded-lg px-4 py-2.5 text-sm text-gray-300 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-purple-500 ${formErrors.emergencyContact ? 'border-red-500' : 'border-white/10'}`}
                  />
                  {formErrors.emergencyContact && <p className="text-[10px] text-red-400 mt-1">{formErrors.emergencyContact}</p>}
                </div>
              </div>

              {/* Validation Summary */}
              {Object.keys(formErrors).length > 0 && (
                <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                  <p className="text-xs font-semibold text-red-400 mb-1">Please fix the following:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    {Object.values(formErrors).map((err, i) => (
                      <li key={i} className="text-[11px] text-red-400">{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Submit */}
              <button
                onClick={handleConfirmBooking}
                disabled={!isFormValid()}
                className={`w-full mt-5 font-semibold py-3 rounded-lg transition-opacity active:scale-[0.99] ${
                  isFormValid()
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white cursor-pointer hover:opacity-90'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                Confirm Booking
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Recent Activity</h3>
            {bookings.length === 0 ? (
              <div className="bg-[#111827] rounded-2xl border border-white/5 p-8 flex flex-col items-center justify-center text-center">
                <div className="w-14 h-14 rounded-full bg-[#1a2236] flex items-center justify-center mb-3">
                  <Clock size={24} className="text-gray-500" />
                </div>
                <p className="text-sm font-medium text-gray-400">No Activity Yet</p>
                <p className="text-[11px] text-gray-600 mt-1">Book a trip to see your recent activities</p>
              </div>
            ) : (
              <div className="bg-[#111827] rounded-2xl border border-white/5 overflow-hidden">
                {bookings.slice(0, 5).map((b, i) => (
                  <div key={i} className="flex items-center gap-4 px-5 py-3 border-b border-white/5 last:border-b-0 hover:bg-white/[0.02]">
                    <div className="w-9 h-9 rounded-full bg-cyan-500/10 flex items-center justify-center shrink-0">
                      <Bus size={16} className="text-cyan-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-200 truncate">Booked {b.from} → {b.to}</p>
                      <p className="text-[10px] text-gray-500">{b.bookId} • {b.passengers} passenger{parseInt(b.passengers) > 1 ? 's' : ''}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-cyan-400">₱{(b.totalAmount || 0).toLocaleString()}</p>
                      <p className="text-[9px] text-gray-600">{new Date(b.bookedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          </>)}
    </UserLayout>
  );
};

export default Dashboard;