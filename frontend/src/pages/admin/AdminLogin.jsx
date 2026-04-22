import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, Lock, AlertTriangle } from 'lucide-react';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (email === 'admin' && password === 'admin123') {
      navigate('/admin/dashboard');
    } else {
      setError('Invalid admin credentials. Please try again.');
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Dark branding */}
      <div className="hidden lg:flex w-[45%] bg-[#0b1120] flex-col items-center justify-center px-12 text-center relative overflow-hidden">
        {/* Subtle grid overlay */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle, rgba(139,92,246,0.3) 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

        <div className="relative z-10 flex flex-col items-center">
          {/* Shield icon */}
          <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center mb-10 shadow-2xl shadow-purple-500/20">
            <ShieldCheck size={56} className="text-purple-200" />
          </div>

          <p className="text-gray-400 text-lg mb-2">Welcome to</p>
          <h1 className="text-5xl font-extrabold text-white mb-2">Linda's InnBus</h1>
          <p className="text-purple-400 text-sm font-semibold tracking-[0.2em] uppercase mb-8">Admin Portal</p>

          <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
            Secure administrative access to manage your bus booking system, monitor operations, and generate reports.
          </p>

          <div className="mt-10 flex items-center gap-2 bg-[#111827] border border-white/10 rounded-full px-5 py-2.5">
            <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            </div>
            <p className="text-sm text-gray-400 font-medium">Secured Access</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Login form */}
      <div className="flex-1 bg-[#060d1b] flex items-center justify-center px-8">
        <div className="w-full max-w-md">
          {/* Admin badge */}
          <div className="flex items-center gap-2 mb-4">
            <Lock size={14} className="text-purple-400" />
            <p className="text-xs font-semibold tracking-wider text-purple-400 uppercase">Administrator Access</p>
          </div>

          <h2 className="text-3xl font-extrabold text-white mb-2">Admin Sign In</h2>
          <p className="text-gray-500 text-sm mb-8">Enter your admin credentials to access the dashboard</p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 mb-5 flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-400" />
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* Admin Email */}
            <div className="mb-5">
              <label className="text-sm font-medium text-gray-300 block mb-2">Admin Email</label>
              <input
                type="text"
                placeholder="jeanko"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                className="w-full bg-[#111827] border border-white/10 rounded-xl px-4 py-3.5 text-base text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
              />
            </div>

            {/* Password */}
            <div className="mb-7">
              <label className="text-sm font-medium text-gray-300 block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  className="w-full bg-[#111827] border border-white/10 rounded-xl px-4 py-3.5 pr-12 text-base text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold text-lg py-3.5 rounded-xl cursor-pointer hover:opacity-90 transition-opacity active:scale-[0.99] shadow-lg shadow-purple-500/20"
            >
              Sign In to Admin
            </button>
          </form>

          <p className="text-sm text-gray-500 text-center mt-6">
            Need an admin account? <span className="text-purple-400 cursor-pointer hover:underline">Contact Administrator</span>
          </p>

          {/* Warning */}
          <div className="mt-6 bg-[#111827] border border-yellow-500/10 rounded-xl px-4 py-3 flex items-start gap-3">
            <AlertTriangle size={18} className="text-yellow-500 mt-0.5 shrink-0" />
            <p className="text-xs text-gray-500 leading-relaxed">
              This is a restricted access area. Unauthorized access attempts will be logged.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
