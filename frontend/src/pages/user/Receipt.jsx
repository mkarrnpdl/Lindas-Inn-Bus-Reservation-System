// src/pages/user/Receipt.jsx
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeftRight, Printer, LayoutDashboard, FileText, Plus, ArrowLeft } from 'lucide-react';
import { setNavIntent } from '../../guards/NavigationGuard';

const Receipt = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const booking = location.state;

  const currentUser = (() => {
    const saved = localStorage.getItem('innbus_user');
    return saved ? JSON.parse(saved) : { fullname: 'Guest', username: 'guest' };
  })();
  const displayName = currentUser.fullname || currentUser.username || 'Guest';

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#060d1b] flex items-center justify-center text-white">
        <div className="text-center">
          <p className="text-xl font-bold mb-2">No booking data found</p>
          <button
            onClick={() => { setNavIntent('user_dashboard'); navigate('/dashboard'); }}
            className="text-cyan-400 hover:underline cursor-pointer"
          >
            Go back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const receiptNum = booking.bookId ||
    `RCP-${String(Math.floor(Math.random() * 999999)).padStart(6, '0')}-${Math.random()
      .toString(36).substring(2, 8).toUpperCase()}`;

  const now       = new Date();
  const bookedDate = now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const bookedTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const generatedAt = now.toLocaleString('en-US');

  const seats       = parseInt(booking.passengers) || 1;
  const totalFare   = booking.totalAmount || (booking.routeFare ? booking.routeFare * seats : 400 * seats);
  const paymentMethod = booking.paymentMethod || 'N/A';

  // ── TXT Download ─────────────────────────────────────────────────
  const handleDownloadTxt = () => {
    const sep  = '='.repeat(44);
    const line = '-'.repeat(44);

    const txt = [
      sep,
      `  LINDA'S INNBUS - BOOKING RECEIPT`,
      `  Generated: ${generatedAt}`,
      sep,
      '',
      `  Receipt No : ${receiptNum}`,
      `  Booked on  : ${bookedDate} at ${bookedTime}`,
      '',
      line,
      'PASSENGER DETAILS',
      line,
      `  Passenger Name : ${booking.passengerName || 'N/A'}`,
      `  Booked By      : ${displayName}`,
      '',
      line,
      'TRIP DETAILS',
      line,
      `  Route          : ${booking.from} -> ${booking.to}`,
      `  Travel Date    : ${booking.travelDate} at ${booking.departureTime}`,
      `  Bus Type       : ${booking.busType}`,
      `  No. of Seats   : ${seats}`,
      `  Seat Numbers   : ${booking.seatNumbers || 'N/A'}`,
      '',
      line,
      'PAYMENT',
      line,
      `  Total Fare     : P${Number(totalFare).toLocaleString()}`,
      `  Payment Method : ${paymentMethod}`,
      `  Status         : Confirmed`,
      '',
      sep,
      `  Thank you for choosing Linda's InnBus!`,
      `  Safe travels!`,
      sep,
    ].join('\n');

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${receiptNum}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };
  // ─────────────────────────────────────────────────────────────────

  return (
    <>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-area, #print-area * { visibility: visible; }
          #print-area {
            position: absolute;
            inset: 0;
            padding: 24px;
            background: #060d1b;
            color: white;
          }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="min-h-screen bg-[#060d1b] text-white">

        {/* Header */}
        <div className="max-w-3xl mx-auto px-6 pt-10 pb-6 no-print">
          <div className="flex items-center gap-2 mb-6">
            <div className="bg-purple-600 rounded-lg p-1.5">
              <ArrowLeftRight size={16} className="text-white" />
            </div>
            <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400 uppercase">
              Linda's InnBus Reservation System
            </p>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold mb-1">Booking Receipt</h1>
              <p className="text-gray-500 text-sm">
                Review your booking details and download your official receipt.
              </p>
            </div>
            <button
              onClick={() => { setNavIntent('user_dashboard'); navigate('/dashboard'); }}
              className="flex items-center gap-2 border border-white/10 text-gray-400 hover:text-white hover:border-white/30 text-sm px-4 py-2 rounded-lg cursor-pointer transition-colors"
            >
              <ArrowLeft size={14} />
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Receipt Card */}
        <div className="max-w-3xl mx-auto px-6 pb-10">
          <div id="print-area" className="bg-[#0a1628] border border-white/5 rounded-2xl overflow-hidden">

            {/* Receipt Header */}
            <div className="bg-[#0f1d33] px-6 py-5 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full" />
                  <p className="text-[11px] font-semibold tracking-wider text-cyan-400 uppercase">
                    Official Receipt
                  </p>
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
              <p className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase mb-4">
                Booking Details
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: 'Passenger Name',  value: booking.passengerName || 'N/A' },
                  { label: 'Booked By',        value: displayName },
                  { label: 'Route',            value: `${booking.from} → ${booking.to}` },
                  { label: 'Travel Schedule',  value: `${booking.travelDate} at ${booking.departureTime}` },
                  { label: 'Bus Type',         value: booking.busType },
                  { label: 'Number of Seats',  value: seats },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-[#111d30] rounded-xl px-4 py-3 border border-white/5">
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider mb-1">{label}</p>
                    <p className="text-sm font-semibold text-gray-200">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Fare + Payment */}
            <div className="px-6 py-5 border-t border-white/5">
              <div className="flex items-end justify-between mb-4">
                <div>
                  <p className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase mb-1">
                    Total Fare
                  </p>
                  <p className="text-3xl font-extrabold text-cyan-400">₱{totalFare.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-gray-500 mb-1">Payment Status</p>
                  <span className="text-[11px] font-bold bg-green-500/20 text-green-400 px-3 py-1 rounded-full">
                    Confirmed
                  </span>
                </div>
              </div>
              {paymentMethod !== 'N/A' && (
                <div className="bg-[#111d30] rounded-xl px-4 py-3 border border-white/5 flex items-center justify-between">
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider">Payment Method</p>
                  <span className="text-sm font-semibold text-purple-400">{paymentMethod}</span>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-3 no-print">
            <button
              onClick={handleDownloadTxt}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold text-sm px-8 py-3 rounded-lg cursor-pointer hover:opacity-90 transition-opacity active:scale-[0.98]"
            >
              <FileText size={16} />
              Print Receipt
            </button>
            
            <button
              onClick={() => { setNavIntent('user_dashboard'); navigate('/dashboard'); }}
              className="flex items-center gap-2 bg-[#1a2236] border border-white/10 text-gray-300 hover:text-white font-semibold text-sm px-5 py-2.5 rounded-lg cursor-pointer hover:border-white/20 transition-colors active:scale-[0.98]"
            >
              <Plus size={16} />
              Book Another Trip
            </button>
          </div>
        </div>

        <div className="text-center py-6 no-print">
          <p className="text-xs text-gray-600">© 2025 Linda's InnBus Reservation System</p>
        </div>
      </div>
    </>
  );
};

export default Receipt;