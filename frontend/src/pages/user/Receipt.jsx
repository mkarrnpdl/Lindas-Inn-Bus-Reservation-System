import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Printer, Plus, LogOut } from 'lucide-react';

const Receipt = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state;

  const currentUser = (() => {
    const saved = localStorage.getItem('innbus_user');
    return saved ? JSON.parse(saved) : { fullname: 'Guest', username: 'guest' };
  })();
  const displayName = currentUser.fullname || currentUser.username || 'Guest';

  // Redirect if no booking data
  if (!booking) {
    return (
      <div className="min-h-screen bg-[#060d1b] flex items-center justify-center text-white">
        <div className="text-center">
          <p className="text-xl font-bold mb-2">No booking data found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-cyan-400 hover:underline cursor-pointer"
          >
            Go back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Generate receipt number
  const receiptNum = `RCP-${String(Math.floor(Math.random() * 999999)).padStart(6, '0')}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  // Format booked date
  const bookedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const bookedTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Calculate fare
  const baseFare = 400;
  const seats = parseInt(booking.passengers) || 1;
  const totalFare = baseFare * seats;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#060d1b] text-white">
      {/* Header */}
      <div className="max-w-3xl mx-auto px-6 pt-10 pb-6">
        <div className="flex items-center gap-2 mb-6">
          <div className="bg-purple-600 rounded-lg p-1.5">
            <ArrowLeftRight size={16} className="text-white" />
          </div>
          <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400 uppercase">Linda's InnBus Reservation System</p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold mb-1">Booking Receipt</h1>
            <p className="text-gray-500 text-sm">Review your booking details and print your official receipt.</p>
          </div>
          <button
            onClick={() => { navigate('/'); }}
            className="flex items-center gap-2 border border-white/10 text-gray-400 hover:text-white hover:border-white/30 text-sm px-4 py-2 rounded-lg cursor-pointer transition-colors"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>
      </div>

      {/* Receipt Card */}
      <div className="max-w-3xl mx-auto px-6 pb-10">
        <div className="bg-[#0a1628] border border-white/5 rounded-2xl overflow-hidden">
          {/* Receipt Header */}
          <div className="bg-[#0f1d33] px-6 py-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                <p className="text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">Official Receipt</p>
              </div>
              <p className="text-xl font-bold tracking-wide">{receiptNum}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-gray-500">Booked on</p>
              <p className="text-sm font-medium text-gray-300">{bookedDate} at {bookedTime}</p>
            </div>
          </div>

          {/* Booking Details */}
          <div className="px-6 py-6">
            <p className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase mb-4">Booking Details</p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#111d30] rounded-xl px-4 py-3 border border-white/5">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Passenger Name</p>
                <p className="text-sm font-semibold text-gray-200">{booking.passengerName || 'N/A'}</p>
              </div>
              <div className="bg-[#111d30] rounded-xl px-4 py-3 border border-white/5">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Booked By</p>
                <p className="text-sm font-semibold text-gray-200">{displayName}</p>
              </div>
              <div className="bg-[#111d30] rounded-xl px-4 py-3 border border-white/5">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Route</p>
                <p className="text-sm font-semibold text-gray-200">{booking.from} → {booking.to}</p>
              </div>
              <div className="bg-[#111d30] rounded-xl px-4 py-3 border border-white/5">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Travel Schedule</p>
                <p className="text-sm font-semibold text-gray-200">{booking.travelDate} at {booking.departureTime}</p>
              </div>
              <div className="bg-[#111d30] rounded-xl px-4 py-3 border border-white/5">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Bus Type</p>
                <p className="text-sm font-semibold text-gray-200">{booking.busType}</p>
              </div>
              <div className="bg-[#111d30] rounded-xl px-4 py-3 border border-white/5">
                <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">Number of Seats</p>
                <p className="text-sm font-semibold text-gray-200">{seats}</p>
              </div>
            </div>
          </div>

          {/* Total Fare */}
          <div className="px-6 py-5 border-t border-white/5 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase mb-1">Total Fare</p>
              <p className="text-3xl font-extrabold text-cyan-400">₱{totalFare.toLocaleString()}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-gray-500 mb-1">Payment Status</p>
              <span className="text-[11px] font-bold bg-green-500/20 text-green-400 px-3 py-1 rounded-full">Confirmed</span>
            </div>
          </div>

          {/* Actions */}
          <div className="px-6 py-5 border-t border-white/5 flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-semibold text-sm px-5 py-2.5 rounded-lg cursor-pointer hover:opacity-90 transition-opacity active:scale-[0.98]"
            >
              <Printer size={16} />
              Print Receipt
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 bg-[#1a2236] border border-white/10 text-gray-300 hover:text-white font-semibold text-sm px-5 py-2.5 rounded-lg cursor-pointer hover:border-white/20 transition-colors active:scale-[0.98]"
            >
              <Plus size={16} />
              Book Another Trip
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-6">
        <p className="text-xs text-gray-600">© 2025 Linda's InnBus Reservation System</p>
      </div>
    </div>
  );
};

export default Receipt;
