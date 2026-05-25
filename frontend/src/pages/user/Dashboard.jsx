import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import UserLayout from '../../components/layout/UserLayout';
import cubaoImg from "../../assets/Cubao.jpg";
import dimasalangImg from "../../assets/Dimasalang.jpg";
import lucenaImg from "../../assets/Lucena.jpg";
import pasayImg from "../../assets/Pasay.webp";
import pitxImg from "../../assets/PITX.webp";
import nagaImg from "../../assets/Naga.jpg";
import sorsogonImg from "../../assets/Sorsogon.jpg";
import allenImg from "../../assets/Allen.jpg";
import taclobanImg from "../../assets/Tacloban.jpg";
import guiuanImg from "../../assets/Guiuan.jpg";
import biliranImg from "../../assets/Biliran.jpg";
import sogodImg from "../../assets/Sogod.jpg";
import ormocImg from "../../assets/Ormoc.jpg";
import liloanImg from "../../assets/Liloan.jpg";
import surigaoImg from "../../assets/Surigao.jpg";
import butuanImg from "../../assets/Butuan.jpg";
import davaoImg from "../../assets/Davao.jpg";
import catbaloganImg from "../../assets/Catbalogan.jpg";
import { setNavIntent, clearNavIntent } from '../../guards/NavigationGuard';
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

  // ── Dark / Light mode ──────────────────────────────────────────────
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('innbus_theme');
    return saved ? saved === 'dark' : true; // default: dark
  });

  useEffect(() => {
    localStorage.setItem('innbus_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);
  // ───────────────────────────────────────────────────────────────────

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
  const [notificationsList, setNotifications] = useState(() => {
    const saved = localStorage.getItem('innbus_user_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const handleLogout = () => {
    localStorage.removeItem('innbus_user');
    sessionStorage.removeItem('token');
    clearNavIntent();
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

  const totalSpent = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const upcomingTrips = bookings.filter((b) => new Date(b.travelDate) >= new Date()).length;
  const cancelledCount = notificationsList.filter((n) => n.type === 'booking_deleted').length;
  const loyaltyPoints = bookings.length * 50;

  const [selectedRoute, setSelectedRoute] = useState(null);
  const [tripSearch, setTripSearch] = useState({ tripType: 'One-way', to: '', date: '', travelers: '1', searched: false });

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
    for (let i = 0; i < count; i++) seats.push(`S${Math.floor(Math.random() * 40) + 1}`);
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
    if (!bookingForm[key] || !bookingForm[key].trim()) errors[key] = `${label} is required`;
  });
  if (bookingForm.from && bookingForm.to && bookingForm.from === bookingForm.to)
    errors.to = 'Destination must be different from Origin';
  if (bookingForm.travelDate && new Date(bookingForm.travelDate) < new Date(new Date().toDateString()))
    errors.travelDate = 'Travel date cannot be in the past';
  if (bookingForm.passengers && (parseInt(bookingForm.passengers) < 1 || isNaN(parseInt(bookingForm.passengers))))
    errors.passengers = 'At least 1 passenger is required';
  
  // Contact number validation - exactly 11 digits
  if (bookingForm.contactNumber && bookingForm.contactNumber.length > 0) {
    const phoneRegex = /^[0-9]{11}$/;
    if (!phoneRegex.test(bookingForm.contactNumber)) {
      errors.contactNumber = 'Contact number must be exactly 11 digits (e.g., 09123456789)';
    }
  }
  
  // Emergency contact validation - exactly 11 digits
  if (bookingForm.emergencyContact && bookingForm.emergencyContact.length > 0) {
    const phoneRegex = /^[0-9]{11}$/;
    if (!phoneRegex.test(bookingForm.emergencyContact)) {
      errors.emergencyContact = 'Emergency contact must be exactly 11 digits (e.g., 09123456789)';
    }
  }
  
  return errors;
};
  const isFormValid = () =>
    requiredFields.every(({ key }) => bookingForm[key] && bookingForm[key].trim()) &&
    bookingForm.from !== bookingForm.to &&
    new Date(bookingForm.travelDate) >= new Date(new Date().toDateString()) &&
    parseInt(bookingForm.passengers) >= 1;

  const handleConfirmBooking = () => {
  const errors = validateForm();
  setFormErrors(errors);
  if (Object.keys(errors).length > 0) return;

  // Get the selected route to use its actual fare
  const selectedRouteData = selectedRoute !== null ? availableRoutes[selectedRoute] : null;
  const routeFare = selectedRouteData ? parseFloat(selectedRouteData.fare) : 400;
  
  const seats = parseInt(bookingForm.passengers) || 1;
  const totalAmount = routeFare * seats;
  const bookId = generateBookId();
  const seatNumbers = generateSeatNumbers(seats);

  const newBooking = { ...bookingForm, bookId, seatNumbers, totalAmount, bookedAt: new Date().toISOString() };
  const updated = [newBooking, ...bookings];
  setBookings(updated);
  localStorage.setItem('innbus_bookings', JSON.stringify(updated));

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

  setNavIntent('user_receipt');
  navigate('/receipt', { state: { ...bookingForm, totalAmount, routeFare } });
};

  const scrollRef = useRef(null);
  const scroll = (dir) => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const [currentTime, setCurrentTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const formattedTime = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  });

  const ROUTE_COLORS = [
    'from-blue-600 to-blue-400','from-emerald-600 to-emerald-400','from-orange-500 to-orange-400',
    'from-purple-600 to-purple-400','from-teal-600 to-teal-400','from-pink-600 to-pink-400',
    'from-cyan-600 to-cyan-400','from-indigo-600 to-indigo-400','from-red-600 to-red-400',
    'from-yellow-600 to-yellow-400','from-lime-600 to-lime-400','from-violet-600 to-violet-400',
    'from-fuchsia-600 to-fuchsia-400','from-sky-600 to-sky-400','from-rose-600 to-rose-400',
    'from-amber-600 to-amber-400','from-green-600 to-green-400','from-slate-600 to-slate-400',
  ];

const DEFAULT_ROUTES = [
  { id: 1,  from: 'Calbayog City', to: 'Dimasalang',  duration: '2–3 hrs',   fare: '1450', img: dimasalangImg },
  { id: 2,  from: 'Calbayog City', to: 'Cubao',        duration: '12–14 hrs', fare: '2500', img: cubaoImg },
  { id: 3,  from: 'Calbayog City', to: 'Pasay',        duration: '12–14 hrs', fare: '2400', img: pasayImg },
  { id: 4,  from: 'Calbayog City', to: 'PITX',         duration: '12–14 hrs', fare: '2500', img: pitxImg },
  { id: 5,  from: 'Calbayog City', to: 'Lucena',       duration: '14–16 hrs', fare: '1700', img: lucenaImg },
  { id: 6,  from: 'Calbayog City', to: 'Naga',         duration: '15–17 hrs', fare: '1350', img: nagaImg },
  { id: 7,  from: 'Calbayog City', to: 'Sorsogon',     duration: '16–18 hrs', fare: '900',  img: sorsogonImg },
  { id: 8,  from: 'Calbayog City', to: 'Allen',        duration: '1–2 hrs',   fare: '250',  img: allenImg },
  { id: 9,  from: 'Calbayog City', to: 'Tacloban',     duration: '3–4 hrs',   fare: '350',  img: taclobanImg },
  { id: 10, from: 'Calbayog City', to: 'Guiuan',       duration: '5–6 hrs',   fare: '600',  img: guiuanImg },
  { id: 11, from: 'Calbayog City', to: 'Biliran',      duration: '3–4 hrs',   fare: '450',  img: biliranImg },
  { id: 12, from: 'Calbayog City', to: 'Sogod',        duration: '4–5 hrs',   fare: '750',  img: sogodImg },
  { id: 13, from: 'Calbayog City', to: 'Ormoc',        duration: '4–5 hrs',   fare: '550',  img: ormocImg },
  { id: 14, from: 'Calbayog City', to: 'Liloan',       duration: '5–6 hrs',   fare: '950',  img: liloanImg },
  { id: 15, from: 'Calbayog City', to: 'Surigao',      duration: '6–8 hrs',   fare: '1600', img: surigaoImg },
  { id: 16, from: 'Calbayog City', to: 'Butuan',       duration: '8–10 hrs',  fare: '2050', img: butuanImg },
  { id: 17, from: 'Calbayog City', to: 'Davao',        duration: '12–14 hrs', fare: '2800', img: davaoImg },
  { id: 18, from: 'Calbayog City', to: 'Catbalogan',   duration: '12–14 hrs', fare: '250',  img: catbaloganImg },
];

 const [availableRoutes, setAvailableRoutes] = useState(() => {
    const saved = localStorage.getItem('innbus_routes');
    if (!saved) return DEFAULT_ROUTES;
    const parsed = JSON.parse(saved);
    return parsed.map((r) => {
      const defaultRoute = DEFAULT_ROUTES.find((d) => d.id === r.id || d.to === r.to);
      return { ...r, img: defaultRoute?.img || r.img || '' };
    });
  });

  const stats = [
    { label: 'Total Bookings', value: String(bookings.length), sub: 'All-time bookings', color: 'from-blue-600 to-blue-400', icon: CalendarDays },
    { label: 'Total Spent', value: `₱${totalSpent.toLocaleString()}`, sub: 'All expenses', color: 'from-orange-500 to-orange-400', icon: CreditCard },
    { label: 'Upcoming Trips', value: upcomingTrips > 0 ? String(upcomingTrips) : 'None', sub: 'Scheduled trips', color: 'from-emerald-500 to-emerald-400', icon: Bus },
    { label: 'Cancelled Bookings', value: String(cancelledCount), sub: 'All-time cancels', color: 'from-red-500 to-red-400', icon: XCircle },
    { label: 'Loyalty Points', value: String(loyaltyPoints), sub: 'Reward points', color: 'from-teal-500 to-teal-400', icon: Star },
  ];

  // ── Theme-aware class helpers ──────────────────────────────────────
  const t = {
    page:        darkMode ? 'bg-[#0b1120] text-white'           : 'bg-gray-50 text-gray-900',
    card:        darkMode ? 'bg-[#111827] border-white/20'        : 'bg-white border-gray-200',
    input:       darkMode ? 'bg-[#1a2236] border-white/20 text-gray-300 placeholder-gray-500'
                          : 'bg-gray-100 border-gray-300 text-gray-800 placeholder-gray-400',
    subtext:     darkMode ? 'text-gray-500'  : 'text-gray-400',
    label:       darkMode ? 'text-gray-400'  : 'text-gray-500',
    muted:       darkMode ? 'text-gray-300'  : 'text-gray-700',
    rowHover:    darkMode ? 'hover:bg-white/[0.02]' : 'hover:bg-gray-50',
    divider:     darkMode ? 'border-white/5' : 'border-gray-100',
    selectBg:    darkMode ? 'bg-[#1a2236] border-white/20 text-gray-300'
                          : 'bg-gray-100 border-gray-300 text-gray-800',
    emptyBg:     darkMode ? 'bg-[#1a2236]'  : 'bg-gray-100',
    statIcon:    darkMode ? 'bg-cyan-500/10' : 'bg-cyan-50',
  };
  // ───────────────────────────────────────────────────────────────────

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
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((d) => !d)}
    >
      {/* Welcome — dashboard only */}
      {/* === RESERVE === */}
      {activeNav === 'reserve' && (() => {
        const route = selectedRoute !== null ? availableRoutes[selectedRoute] : null;
        return (
          <div className={`rounded-2xl border ${t.card} p-6`}>
              {/* Header inside card */}
              <div className="mb-5">
                <button
                  onClick={() => { setActiveNav('dashboard'); setFormErrors({}); }}
                  className={`flex items-center gap-1.5 text-sm font-medium cursor-pointer hover:text-purple-400 transition-colors mb-3 ${t.subtext}`}
                >
                  ← Back
                </button>
                <h3 className="text-xl font-bold mb-2">Reserve Bus</h3>
                {route && (
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br ${route.color}`}>
                      <MapPin size={12} className="text-white" />
                    </div>
                    <p className={`text-sm font-semibold ${t.muted}`}>{route.from}</p>
                    <ArrowLeftRight size={13} className={t.subtext} />
                    <p className={`text-sm font-semibold ${t.muted}`}>{route.to}</p>
                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${darkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>{route.duration} • ₱{route.fare}</span>
                  </div>
                )}
              </div>
              <div className={`border-t mb-5 ${t.divider}`}></div>
              {/* Passenger Name */}
              <div className="mb-4">
                <label className={`text-xs ${t.label} block mb-1.5`}>Passenger Name <span className="text-red-400">*</span></label>
                <input type="text" placeholder="Enter passenger name"
                  value={bookingForm.passengerName}
                  onChange={(e) => handleBookingChange('passengerName', e.target.value)}
                  className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 ${t.input} ${formErrors.passengerName ? 'border-red-500' : ''}`} />
                {formErrors.passengerName && <p className="text-[10px] text-red-400 mt-1">{formErrors.passengerName}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Bus Type */}
                <div>
                  <label className={`text-xs ${t.label} block mb-1.5`}>Bus Type</label>
                  <div className="relative">
                    <select value={bookingForm.busType} onChange={(e) => handleBookingChange('busType', e.target.value)}
                      className={`w-full border rounded-lg px-4 py-2.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer ${t.selectBg}`}>
                      {['DLTBCo','Silver Star Liner','Philtranco','Eagle Star','Elavil Tours Phils. Inc.'].map(o => <option key={o}>{o}</option>)}
                    </select>
                    <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 ${t.subtext} pointer-events-none`} />
                  </div>
                </div>

                {/* Travel Date — FIX 2: calendar-only, no manual typing */}
                <div>
                  <label className={`text-xs ${t.label} block mb-1.5`}>Travel Date <span className="text-red-400">*</span></label>
                  <input
                    type="date"
                    value={bookingForm.travelDate}
                    onClick={(e) => e.currentTarget.showPicker?.()}
                    onKeyDown={(e) => e.preventDefault()}
                    onChange={(e) => handleBookingChange('travelDate', e.target.value)}
                    className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer ${t.input} ${formErrors.travelDate ? 'border-red-500' : ''}`}
                  />
                  {formErrors.travelDate && <p className="text-[10px] text-red-400 mt-1">{formErrors.travelDate}</p>}
                </div>

                {/* Departure Time */}
                <div>
                  <label className={`text-xs ${t.label} block mb-1.5`}>Departure Time <span className="text-red-400">*</span></label>
                  <div className="relative">
                    <select value={bookingForm.departureTime} onChange={(e) => handleBookingChange('departureTime', e.target.value)}
                      className={`w-full border rounded-lg px-4 py-2.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer ${t.selectBg} ${formErrors.departureTime ? 'border-red-500' : ''}`}>
                      <option value="">Select time</option>
                      {[['04:00','04:00 AM'],['06:00','06:00 AM'],['08:00','08:00 AM'],['10:00','10:00 AM'],['12:00','12:00 PM'],['14:00','02:00 PM'],['16:00','04:00 PM'],['18:00','06:00 PM'],['20:00','08:00 PM']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                    <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 ${t.subtext} pointer-events-none`} />
                  </div>
                  {formErrors.departureTime && <p className="text-[10px] text-red-400 mt-1">{formErrors.departureTime}</p>}
                </div>

                {/* Passengers */}
                <div>
                  <label className={`text-xs ${t.label} block mb-1.5`}>No. of Passengers <span className="text-red-400">*</span></label>
                  <input type="number" placeholder="1" min="1" value={bookingForm.passengers} onChange={(e) => handleBookingChange('passengers', e.target.value)}
                    className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 ${t.input} ${formErrors.passengers ? 'border-red-500' : ''}`} />
                  {formErrors.passengers && <p className="text-[10px] text-red-400 mt-1">{formErrors.passengers}</p>}
                </div>

                {/* Contact */}
                 <div>
                   <label className={`text-xs ${t.label} block mb-1.5`}>Contact Number <span className="text-red-400">*</span></label>
                        <input 
                          type="tel" 
                          placeholder="09123456789" 
                          value={bookingForm.contactNumber} 
                          onChange={(e) => {
                     // Only allow numbers
                    const onlyNumbers = e.target.value.replace(/[^0-9]/g, '');
                 // Limit to 11 digits (standard PH mobile number)
                    const limited = onlyNumbers.slice(0, 11);
                           handleBookingChange('contactNumber', limited);
                   }}
                   className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 ${t.input} ${formErrors.contactNumber ? 'border-red-500' : ''}`} 
                 />
               {formErrors.contactNumber && <p className="text-[10px] text-red-400 mt-1">{formErrors.contactNumber}</p>}
                  <p className="text-[9px] text-gray-500 mt-0.5">Enter 11 digits (e.g., 09XXXXXXXX)</p>
              </div>

                {/* Emergency Contact */}
                <div>
                  <label className={`text-xs ${t.label} block mb-1.5`}>Emergency Contact <span className="text-red-400">*</span></label>
                  <input type="text" placeholder="+63 9XX XXX XXXX" value={bookingForm.emergencyContact} onChange={(e) => handleBookingChange('emergencyContact', e.target.value)}
                    className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 ${t.input} ${formErrors.emergencyContact ? 'border-red-500' : ''}`} />
                  {formErrors.emergencyContact && <p className="text-[10px] text-red-400 mt-1">{formErrors.emergencyContact}</p>}
                </div>
              </div>

              {/* Special Requests */}
              <div className="mt-4">
                <label className={`text-xs ${t.label} block mb-1.5`}>Special Requests(Optional Only)</label>
                <textarea placeholder="Any special requests or notes" rows={2} value={bookingForm.specialRequests}
                  onChange={(e) => handleBookingChange('specialRequests', e.target.value)}
                  className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 resize-none ${t.input}`} />
              </div>

              {/* Errors */}
              {Object.keys(formErrors).length > 0 && (
                <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                  <p className="text-xs font-semibold text-red-400 mb-1">Please fix the following:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    {Object.values(formErrors).map((err, i) => <li key={i} className="text-[11px] text-red-400">{err}</li>)}
                  </ul>
                </div>
              )}

              <button
                onClick={handleConfirmBooking}
                disabled={!isFormValid()}
                className={`w-full mt-5 font-semibold py-3 rounded-lg transition-opacity active:scale-[0.99] ${
                  isFormValid() ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white cursor-pointer hover:opacity-90' : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                Confirm Booking
              </button>
            </div>
        );
      })()}

      {/* === BOOKINGS === */}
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
            <p className={`${t.subtext} text-sm mb-6`}>
              View and manage all your bus bookings{q ? ` — showing ${filtered.length} result${filtered.length !== 1 ? 's' : ''}` : ''}
            </p>
            {filtered.length === 0 ? (
              <div className={`rounded-2xl border ${t.card} p-12 flex flex-col items-center justify-center text-center`}>
                <div className={`w-16 h-16 rounded-2xl ${t.emptyBg} flex items-center justify-center mb-4`}>
                  <ClipboardList size={32} className={t.subtext} />
                </div>
                <p className={`text-lg font-semibold ${t.muted}`}>{q ? 'No matching bookings' : 'No bookings yet'}</p>
                <p className={`text-sm ${t.subtext} mt-1`}>{q ? 'Try a different search term' : 'Your booking history will appear here'}</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filtered.map((b, i) => (
                  <div key={i} className={`rounded-2xl border ${t.card} p-5`}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                        <p className="text-sm font-bold text-cyan-400">{b.bookId}</p>
                      </div>
                      <span className="text-[11px] font-bold bg-green-500/20 text-green-400 px-3 py-1 rounded-full">Confirmed</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        { l: 'Route', v: `${b.from} → ${b.to}` },
                        { l: 'Travel Date', v: `${b.travelDate} at ${b.departureTime}` },
                        { l: 'Seat Numbers', v: b.seatNumbers },
                        { l: 'Total Amount', v: `₱${b.totalAmount.toLocaleString()}`, cyan: true },
                      ].map(({ l, v, cyan }) => (
                        <div key={l}>
                          <p className={`text-[10px] ${t.label} uppercase tracking-wider mb-0.5`}>{l}</p>
                          <p className={`text-sm font-medium ${cyan ? 'text-cyan-400' : t.muted}`}>{v}</p>
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                      {[
                        { l: 'Passenger', v: b.passengerName || 'N/A' },
                        { l: 'Bus Type', v: b.busType },
                        { l: 'Passengers', v: b.passengers },
                        { l: 'Booked At', v: new Date(b.bookedAt).toLocaleDateString() },
                      ].map(({ l, v }) => (
                        <div key={l}>
                          <p className={`text-[10px] ${t.label} uppercase tracking-wider mb-0.5`}>{l}</p>
                          <p className={`text-sm font-medium ${t.muted}`}>{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* === PROFILE === */}
      {activeNav === 'profile' && (
        <div>
          <h3 className="text-xl font-bold mb-1">Profile</h3>
          <p className={`${t.subtext} text-sm mb-6`}>Manage your personal information</p>
          {profileSaved && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3 mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <p className="text-sm text-green-400">Profile saved successfully!</p>
            </div>
          )}
          <div className={`rounded-2xl border ${t.card} p-6 mb-6`}>
            <h4 className="text-lg font-bold mb-5">Personal Information</h4>
            <div className="mb-4">
              <label className={`text-sm ${t.label} block mb-1.5`}>Full Name</label>
              <input
                type="text"
                value={profileForm.fullname}
                onChange={(e) => setProfileForm({ ...profileForm, fullname: e.target.value })}
                disabled={!profileEditing}
                className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 ${t.input} ${!profileEditing ? 'opacity-60' : ''}`}
              />
            </div>
            <div className="mb-5">
              <label className={`text-sm ${t.label} block mb-1.5`}>Email Address</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                disabled={!profileEditing}
                className={`w-full border rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 ${t.input} ${!profileEditing ? 'opacity-60' : ''}`}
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
                  <button
                    onClick={() => { setProfileEditing(false); setProfileForm({ fullname: currentUser.fullname || currentUser.username || 'Guest', email: currentUser.email || '' }); }}
                    className={`border text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer transition-colors ${darkMode ? 'bg-[#1a2236] border-white/10 text-gray-300 hover:border-white/20' : 'bg-gray-100 border-gray-300 text-gray-600 hover:border-gray-400'}`}
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
          <div className={`rounded-2xl border ${t.card} p-6`}>
            <h4 className="text-lg font-bold mb-4">Account Stats</h4>
            <div className="flex flex-col gap-y-3">
              {[
                { l: 'Member Since', v: bookings.length > 0 ? new Date(bookings[bookings.length - 1].bookedAt).toLocaleDateString() : 'N/A' },
                { l: 'Total Bookings', v: bookings.length },
                { l: 'Total Spent', v: `₱${totalSpent.toLocaleString()}`, cyan: true },
              ].map(({ l, v, cyan }) => (
                <div key={l} className="flex items-center justify-between">
                  <p className={`text-sm ${t.label}`}>{l}</p>
                  <p className={`text-sm font-medium ${cyan ? 'text-cyan-400' : t.muted}`}>{v}</p>
                </div>
              ))}
              <div className="flex items-center justify-between">
                <p className={`text-sm ${t.label}`}>Account Status</p>
                <span className="text-xs font-semibold bg-green-500/20 text-green-400 px-3 py-1 rounded-full">Active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* === SETTINGS === */}
      {activeNav === 'settings' && (
        <div>
          <h3 className="text-xl font-bold mb-1">Settings</h3>
          <p className={`${t.subtext} text-sm mb-6`}>Manage your account settings and preferences</p>
          {settingsSaved && (
            <div className="bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3 mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <p className="text-sm text-green-400">Settings saved successfully!</p>
            </div>
          )}
          <div className={`rounded-2xl border ${t.card} p-6`}>
            <h4 className="text-lg font-bold mb-4">Notifications</h4>
            {[
              { l: 'Email Notifications', k: 'emailNotif' },
              { l: 'SMS Notifications', k: 'smsNotif' },
            ].map(({ l, k }) => (
              <div key={k} className="flex items-center justify-between mb-3">
                <p className={`text-sm ${t.muted}`}>{l}</p>
                <input
                  type="checkbox"
                  checked={settings[k]}
                  onChange={(e) => setSettings({ ...settings, [k]: e.target.checked })}
                  className="w-4 h-4 accent-purple-600 cursor-pointer"
                />
              </div>
            ))}
            <h4 className="text-lg font-bold mb-4 mt-6">Privacy</h4>
            <div className="flex items-center justify-between mb-6">
              <p className={`text-sm ${t.muted}`}>Profile Visibility</p>
              <select
                value={settings.visibility}
                onChange={(e) => setSettings({ ...settings, visibility: e.target.value })}
                className={`border rounded-lg px-3 py-1.5 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer pr-8 ${t.selectBg}`}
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

      {/* === DASHBOARD === */}
      {activeNav === 'dashboard' && (
        <>
          {/* FIX 1: Dark mode option colors for destination dropdown */}
          {darkMode && (
            <style>{`
              .innbus-dest-select option {
                background-color: #1a2236;
                color: #e2e8f0;
              }
              .innbus-dest-select option:checked {
                background-color: #eab308;
                color: #111827;
              }
            `}</style>
          )}

          {/* Hero Banner */}
          <div className="-mx-6 -mt-6 mb-6 px-6 pt-8 pb-6 bg-[#1a3a8f]">
            {/* Welcome */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Welcome back, <span className="text-yellow-400">{userName}</span>
                </h2>
                <p className="text-blue-200 text-sm mt-1">Manage your bus bookings and reservations</p>
              </div>
              <div className="text-right">
                <p className="text-blue-300 text-xs">Today's Date</p>
                <p className="text-sm font-medium text-white">{formattedDate}</p>
                <p className="text-lg font-bold tabular-nums text-yellow-400 mt-0.5">{formattedTime}</p>
              </div>
            </div>

            {/* Trip Search Bar */}
            <div className="rounded-lg border-2 border-yellow-400 bg-white px-3 py-2">
              {/* Trip type row */}
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                {['One-way', 'Round-trip'].map((type) => (
                  <label key={type} className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="radio"
                      name="tripType"
                      value={type}
                      checked={tripSearch.tripType === type}
                      onChange={(e) => setTripSearch((p) => ({ ...p, tripType: e.target.value }))}
                      className="accent-yellow-500 cursor-pointer"
                    />
                    <span className="text-xs font-medium text-gray-700">{type}</span>
                  </label>
                ))}
              </div>

              {/* Search fields row */}
              <div className="flex flex-col md:flex-row gap-0 rounded-md overflow-hidden border border-gray-200">
                {/* Leaving From */}
                <div className="flex-1 flex items-center gap-1.5 px-2 py-1.5 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50">
                  <Bus size={12} className="text-yellow-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[8px] font-semibold uppercase tracking-wider text-gray-400">Leaving from</p>
                    <p className="text-[11px] font-bold text-gray-800 truncate">Calbayog City</p>
                  </div>
                </div>

                {/* Arrow */}
                <div className="hidden md:flex items-center justify-center px-1 bg-gray-50">
                  <ArrowLeftRight size={11} className="text-yellow-500" />
                </div>

                {/* Going To */}
                <div className="flex-1 flex items-center gap-1 px-2 py-1.5 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50">
                  <MapPin size={12} className="text-yellow-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[8px] font-semibold uppercase tracking-wider text-gray-400">Going to</p>
                    <select
                      value={tripSearch.to}
                      onChange={(e) => setTripSearch((p) => ({ ...p, to: e.target.value }))}
                      className="innbus-dest-select w-full bg-transparent text-[11px] font-bold focus:outline-none cursor-pointer text-gray-800"
                    >
                      <option value="">Any destination</option>
                      {availableRoutes.map((r) => (
                        <option key={r.id || r.to} value={r.to}>{r.to}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Travel Date */}
                <div className="flex-1 flex items-center gap-1.5 px-2 py-1.5 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50">
                  <CalendarDays size={12} className="text-yellow-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[8px] font-semibold uppercase tracking-wider text-gray-400">Travel date</p>
                    <input
                      type="date"
                      value={tripSearch.date}
                      onClick={(e) => e.currentTarget.showPicker?.()}
                      onKeyDown={(e) => e.preventDefault()}
                      onChange={(e) => setTripSearch((p) => ({ ...p, date: e.target.value }))}
                      className="w-full bg-transparent text-[11px] font-bold focus:outline-none cursor-pointer text-gray-800"
                    />
                  </div>
                </div>

                {/* Travelers */}
                <div className="flex-1 flex items-center gap-1.5 px-2 py-1.5 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50">
                  <Star size={12} className="text-yellow-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[8px] font-semibold uppercase tracking-wider text-gray-400">Travelers</p>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={tripSearch.travelers}
                      onChange={(e) => setTripSearch((p) => ({ ...p, travelers: e.target.value }))}
                      className="w-full bg-transparent text-[11px] font-bold focus:outline-none text-gray-800"
                    />
                  </div>
                </div>

                {/* Search Button */}
                <button
                  onClick={() => setTripSearch((p) => ({ ...p, searched: true }))}
                  className="flex items-center justify-center bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold text-xs px-5 py-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  Explore
                </button>
              </div>
            </div>
          </div>

          {/* Search Results */}

          {tripSearch.searched && (() => {
            const results = availableRoutes.filter((r) =>
              (!tripSearch.to || r.to === tripSearch.to)
            );
            return (
              <div className="mb-6">
                <p className={`text-sm font-semibold ${t.muted} mb-3`}>
                  {results.length > 0
                    ? `${results.length} route${results.length !== 1 ? 's' : ''} found${tripSearch.to ? ` to ${tripSearch.to}` : ''}`
                    : 'No routes found for your search.'}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {results.map((route, i) => {
                    const routeIdx = availableRoutes.indexOf(route);
                    return (
                      <div
                        key={route.id || i}
                        className={`rounded-2xl border ${t.card} overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] group`}
                        onClick={() => {
                          setBookingForm((prev) => ({ ...prev, from: route.from, to: route.to, passengers: tripSearch.travelers || '1', travelDate: tripSearch.date || '' }));
                          setSelectedRoute(routeIdx);
                          setActiveNav('reserve');
                        }}
                      >
                   <div className="relative h-36 overflow-hidden">
                         {route.img ? (
                          <img
                             src={route.img}
                             alt={route.to}
                              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => { e.target.style.display = 'none'; }}
                            />
                             ) : (
                           <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
                       <MapPin size={28} className="text-gray-400" />
                        </div>
                           )}
                    </div>
                        <div className="p-3">
                          <p className={`text-sm font-bold ${t.muted}`}>{route.to}</p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <MapPin size={11} className="text-gray-400 shrink-0" />
                            <p className={`text-xs ${t.subtext}`}>{route.from}</p>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <p className={`text-[10px] ${t.subtext}`}>{route.duration}{tripSearch.date ? ` • ${tripSearch.date}` : ''}</p>
                            <div className="text-right">
                              <p className="text-sm font-bold text-cyan-400">₱{Number(route.fare).toLocaleString()}</p>
                              <p className={`text-[9px] ${t.subtext}`}>per traveler</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Available Trip Destinations */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Available Trip Destinations</h3>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${darkMode ? 'bg-white/5 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
                  {availableRoutes.length} routes
                </span>
                <button
                  onClick={() => scroll(-1)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer transition-colors ${darkMode ? 'border-white/10 text-gray-400 hover:text-white hover:border-white/30 bg-[#111827]' : 'border-gray-200 text-gray-500 hover:text-gray-800 hover:border-gray-400 bg-white'}`}
                >
                  ‹
                </button>
                <button
                  onClick={() => scroll(1)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer transition-colors ${darkMode ? 'border-white/10 text-gray-400 hover:text-white hover:border-white/30 bg-[#111827]' : 'border-gray-200 text-gray-500 hover:text-gray-800 hover:border-gray-400 bg-white'}`}
                >
                  ›
                </button>
              </div>
            </div>
            <div
              ref={scrollRef}
              className="flex gap-4 overflow-x-auto pb-2"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              <style>{`.innbus-scroll::-webkit-scrollbar { display: none; }`}</style>
              {availableRoutes.map((route, i) => (
                <div
                  key={route.id || i}
                  className={`rounded-2xl border ${t.card} overflow-hidden cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] group shrink-0`}
                  style={{ width: '220px' }}
                  onClick={() => {
                    setBookingForm((prev) => ({ ...prev, from: route.from, to: route.to }));
                    setSelectedRoute(i);
                    setActiveNav('reserve');
                  }}
                >
           {/* IMAGE SECTION - REPLACE THIS ENTIRE BLOCK */}
              <div className="relative" style={{ height: '140px' }}>
                {route.img ? (
                  <img
                    src={route.img}
                    alt={route.to}
                      className="absolute inset-0 w-full h-full object-cover"
                       onError={(e) => { e.target.style.display = 'none'; }}
                    />
                        ) : (
                <div className="absolute inset-0 bg-gray-700 flex items-center justify-center">
                   <MapPin size={32} className="text-gray-400" />
                </div>
               )}
                </div>
                  <div className="p-3">
                    <p className={`text-sm font-bold ${t.muted}`}>{route.to}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <MapPin size={11} className="text-gray-400 shrink-0" />
                      <p className={`text-xs ${t.subtext} truncate`}>{route.from}</p>
                    </div>
                    <div className="mt-2">
                      <p className="text-sm font-bold text-cyan-400">₱{Number(route.fare).toLocaleString()}</p>
                      <p className={`text-[9px] ${t.subtext}`}>per traveler</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Recent Activity</h3>
            {bookings.length === 0 ? (
              <div className={`rounded-2xl border ${t.card} p-8 flex flex-col items-center justify-center text-center`}>
                <div className={`w-14 h-14 rounded-full ${t.emptyBg} flex items-center justify-center mb-3`}>
                  <Clock size={24} className={t.subtext} />
                </div>
                <p className={`text-sm font-medium ${t.label}`}>No Activity Yet</p>
                <p className={`text-[11px] ${t.subtext} mt-1`}>Book a trip to see your recent activities</p>
              </div>
            ) : (
              <div className={`rounded-2xl border ${t.card} overflow-hidden`}>
                {bookings.slice(0, 5).map((b, i) => (
                  <div key={i} className={`flex items-center gap-4 px-5 py-3 border-b ${t.divider} last:border-b-0 ${t.rowHover}`}>
                    <div className={`w-9 h-9 rounded-full ${t.statIcon} flex items-center justify-center shrink-0`}>
                      <Bus size={16} className="text-cyan-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${t.muted} truncate`}>Booked {b.from} → {b.to}</p>
                      <p className={`text-[10px] ${t.subtext}`}>{b.bookId} • {b.passengers} passenger{parseInt(b.passengers) > 1 ? 's' : ''}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-cyan-400">₱{(b.totalAmount || 0).toLocaleString()}</p>
                      <p className={`text-[9px] ${t.subtext}`}>{new Date(b.bookedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </UserLayout>
  );
};

export default Dashboard;