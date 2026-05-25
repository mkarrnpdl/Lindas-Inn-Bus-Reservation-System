// src/pages/user/Login.jsx
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import InnBusLogo from "../../assets/InnBusLogo.svg";
import { BACKEND_PORT } from "../../services/http";
import { setNavIntent } from "../../guards/NavigationGuard";

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGoSignup = (e) => {
    e.preventDefault();
    setNavIntent("signup");
    navigate("/signup");
  };

  const handleGoAdmin = (e) => {
    e.preventDefault();
    setNavIntent("admin_login");
    navigate("/admin");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("All fields are required.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_PORT}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();

      if (response.ok) {
        localStorage.setItem("innbus_user", JSON.stringify(result.user));
        setNavIntent("user_dashboard");
        navigate("/dashboard");
      } else {
        setError(result.message || "Login failed.");
      }
    } catch (err) {
      console.log(err);
      // Fallback: check local registered users
      const regUsers = JSON.parse(
        localStorage.getItem("innbus_registered_users") || "[]"
      );
      const found = regUsers.find(
        (u) => u.username === username && u.password === password
      );
      if (found) {
        localStorage.setItem(
          "innbus_user",
          JSON.stringify({
            fullname: found.fullname,
            username: found.username,
            email: found.email || "",
          })
        );
        setNavIntent("user_dashboard");
        navigate("/dashboard");
        return;
      }
      setError("Invalid username or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen">
      {/* Left Panel */}
      <div
        className="hidden md:flex md:w-1/2 flex-col items-center justify-center text-white px-12"
        style={{
          background:
            "linear-gradient(145deg, #0d1b4b 0%, #1a0a5e 40%, #3b0a6e 75%, #5a0fa0 100%)",
        }}
      >
        <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-5 mb-6">
          <img src={InnBusLogo} alt="InnBus Logo" className="w-40 h-40 object-contain" />
        </div>
        <h2 className="text-2xl font-light mb-2 tracking-wide text-white/75">Welcome to</h2>
        <div className="flex flex-col items-center leading-none mb-10">
          <h1 className="text-5xl font-extrabold tracking-tight text-yellow-500 mb-1">Linda's Inn</h1>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-500">Bus Reservation</h1>
        </div>
        <p className="text-center text-white/65 text-lg max-w-md leading-relaxed">
          Your trusted partner for comfortable and reliable bus travel. Book your journey with confidence.
        </p>
      </div>

      {/* Right Panel */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white px-6">
        <div className="w-full max-w-md">
          <h2 className="text-5xl font-extrabold text-gray-900 mb-2">Welcome to</h2>
          <h2 className="text-3xl font-extrabold text-gray-600 mb-3">Linda's Inn Bus Reservation</h2>
          <p className="text-gray-500 text-lg mb-7">Sign in to your account to continue</p>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-3 mb-6">
              <p className="text-red-600 text-sm font-medium">{error}</p>
            </div>
          )}

          <form className="flex flex-col gap-y-3" onSubmit={handleLogin}>
            <div>
              <label className="text-lg font-medium text-gray-700 block mb-2.5">Username</label>
              <input
                className="w-full border border-gray-300 rounded-xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(""); }}
              />
            </div>

            <div>
              <label className="text-lg font-medium text-gray-700 block mb-2.5">Password</label>
              <div className="relative">
                <input
                  className="w-full border border-gray-300 rounded-xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 pr-14"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(""); }}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={26} /> : <Eye size={26} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-white font-bold text-lg py-4 rounded-xl mt-8 cursor-pointer hover:opacity-90 transition-opacity duration-200 active:scale-[0.98] disabled:opacity-60"
              style={{ background: "linear-gradient(90deg, #0d1b4b 0%, #3b0a6e 50%, #5a0fa0 100%)" }}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <p className="text-center text-lg text-gray-500 mt-1">
              Don't have an account?{" "}
              <a href="/signup" onClick={handleGoSignup} className="text-purple-600 font-semibold ms-1 hover:underline">
                Sign up
              </a>
            </p>

            {/* Hidden admin portal link */}
            <p className="text-center text-xs text-gray-500 mt-0.1">
              <a href="/admin" onClick={handleGoAdmin} className="hover:text-gray-500 transition-colors">
                Admin Portal
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;