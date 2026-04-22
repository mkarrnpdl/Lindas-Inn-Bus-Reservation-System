import { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';

const NotificationPanel = ({ storageKey }) => {
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : [];
  });
  const [showPanel, setShowPanel] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const saved = localStorage.getItem(storageKey);
      setNotifications(saved ? JSON.parse(saved) : []);
    }, 2000);
    return () => clearInterval(interval);
  }, [storageKey]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowPanel(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    const updated = notifications.map((n) => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const clearAll = () => {
    setNotifications([]);
    localStorage.setItem(storageKey, JSON.stringify([]));
  };

  const getDotColor = (type) => {
    if (type === 'booking_confirmed') return 'bg-green-400';
    if (type === 'booking_deleted') return 'bg-red-400';
    if (type === 'new_booking') return 'bg-cyan-400';
    return 'bg-cyan-400';
  };

  return (
    <div className="relative" ref={panelRef}>
      <div className="relative cursor-pointer" onClick={() => setShowPanel(!showPanel)}>
        <Bell size={20} className="text-gray-400 hover:text-gray-200" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full text-[8px] flex items-center justify-center font-bold">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </div>

      {showPanel && (
        <div className="absolute right-0 top-10 w-80 bg-[#111827] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <p className="text-sm font-bold">Notifications</p>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-[10px] text-purple-400 hover:underline cursor-pointer">Mark all read</button>
              )}
              {notifications.length > 0 && (
                <button onClick={clearAll} className="text-[10px] text-red-400 hover:underline cursor-pointer">Clear all</button>
              )}
            </div>
          </div>
          <div className="max-h-72 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Bell size={24} className="text-gray-600 mx-auto mb-2" />
                <p className="text-xs text-gray-500">No notifications yet</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`px-4 py-3 border-b border-white/5 hover:bg-white/[0.03] transition-colors ${
                    !n.read ? 'bg-purple-500/5' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${getDotColor(n.type)}`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-200">{n.title}</p>
                      <p className="text-[11px] text-gray-400 mt-0.5 leading-relaxed">{n.message}</p>
                      <p className="text-[9px] text-gray-600 mt-1">{new Date(n.time).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
