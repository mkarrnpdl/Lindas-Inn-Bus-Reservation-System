// src/pages/common/AccessDenied.jsx
import { useNavigate } from 'react-router-dom';
import { ShieldX, ArrowLeft } from 'lucide-react';

const AccessDenied = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#060d1b] flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <div className="w-24 h-24 rounded-3xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-8">
          <ShieldX size={44} className="text-red-400" />
        </div>

        <h1 className="text-4xl font-extrabold text-white mb-3">Access Denied</h1>
        <p className="text-gray-400 text-base leading-relaxed mb-2">
          Direct URL access is not permitted.
        </p>
        <p className="text-gray-500 text-sm leading-relaxed mb-10">
          You must navigate through the Sign In page to access this area.
          Pasting or typing URLs directly into the address bar is blocked for security.
        </p>

        <button
          onClick={() => navigate('/', { replace: true })}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold px-8 py-3.5 rounded-xl hover:opacity-90 transition-opacity cursor-pointer active:scale-[0.98]"
        >
          <ArrowLeft size={18} />
          Go to Sign In
        </button>
      </div>
    </div>
  );
};

export default AccessDenied;