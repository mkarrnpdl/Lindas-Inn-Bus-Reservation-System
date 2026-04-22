import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { BACKEND_PORT } from "../../services/http";
import InnBusLogo from "../../assets/InnBusLogo.svg";
import { ArrowLeftRight, Eye, EyeOff } from "lucide-react";

const Signup = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const navigate = useNavigate();

    const [signupForm, setSignupForm] = useState({
        fullname: "",
        username: "",
        password: "",
        confirmPassword: ""
    });

    const handleFormSubmit = async (event) => {
        event.preventDefault();

        try {
            if (Object.values(signupForm).some((data) => data !== "")) {
                if (signupForm.password === signupForm.confirmPassword) {

                    // Destructuring with REST syntax
                    const { confirmPassword, ...payload } = signupForm;

                    // Store user locally for the system to work without backend
                    const regUsers = JSON.parse(localStorage.getItem('innbus_registered_users') || '[]');
                    const exists = regUsers.some((u) => u.username === payload.username);
                    if (exists) {
                        alert("Username already taken!");
                        return;
                    }
                    regUsers.push({ ...payload, joinedAt: new Date().toISOString() });
                    localStorage.setItem('innbus_registered_users', JSON.stringify(regUsers));

                    let backendOk = false;
                    try {
                        const response = await fetch(
                            `${BACKEND_PORT}/api/add-user`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify(payload)
                            }  
                        );
                        const result = await response.json();

                        if (response.ok) {
                            backendOk = true;
                        } else {
                            console.log(result.message || "Backend signup failed, using local.");
                        }
                    } catch {
                        console.log("Backend not available, user stored locally.");
                    }

                    alert("Account created successfully!");
                    navigate("/")
                }   
                else {
                    alert("Password Mismatch");
                }
            }
            else {
                alert("All fields are required!");
            }
        } catch (error) {
            console.log(error);
            alert("Unable to connect to the server. Please make sure the backend is running.");
        }
    }

  return (
    <div className="flex w-full min-h-screen">
      {/* Left Panel - Gradient */}
      <div className="hidden md:flex md:w-1/2 flex-col items-center justify-center text-white px-12"
  style={{ background: 'linear-gradient(145deg, #0d1b4b 0%, #1a0a5e 40%, #3b0a6e 75%, #5a0fa0 100%)' }}>
  
   <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-5 mb-6">
      <img src={InnBusLogo} alt="InnBus Logo" className="w-40 h-40 object-contain" />
        </div>
          <h2 className="text-2xl font-light mb-2 tracking-wide text-white/75">Welcome to</h2>

            <div className="flex flex-col items-center leading-none mb-10 ">
              <h1 className="text-5xl font-extrabold tracking-tight text-yellow-500 mb-1">Linda's Inn</h1>
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-500">Bus Reservation</h1>
            </div>

              <p className="text-center text-white/65 text-lg max-w-md leading-relaxed">
                   Your trusted partner for comfortable and reliable bus travel. Book your journey with confidence.
              </p>
      </div>

      {/* Right Panel - Signup Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center bg-white px-5">
        <div className="w-full max-w-md">
          <h2 className="text-5xl font-extrabold text-gray-900 mb-1">Create Account</h2>
          <p className="text-gray-500 text-lg mb-10">Sign up to start booking your trips</p>

          <form className="flex flex-col gap-y-2" onSubmit={handleFormSubmit}>
            <div>
              <label className="text-lg font-medium text-gray-700 block mb-1">Full Name</label>
              <input
                className="w-full border border-gray-300 rounded-xl px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400"
                type="text"
                placeholder="Enter your full name"
                value={signupForm.fullname}
                onChange={(event) => setSignupForm({ ...signupForm, fullname: event.target.value })}
              />
            </div>

            <div>
              <label className="text-lg font-medium text-gray-700 block mb-1">Username</label>
              <input
                className="w-full border border-gray-300 rounded-xl px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400"
                type="text"
                placeholder="Choose a username"
                value={signupForm.username}
                onChange={(event) => setSignupForm({ ...signupForm, username: event.target.value })}
              />
            </div>

            <div>
              <label className="text-lg font-medium text-gray-700 block mb-1">Password</label>
              <div className="relative">
                <input
                  className="w-full border border-gray-300 rounded-xl px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 pr-14"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={signupForm.password}
                  onChange={(event) => setSignupForm({ ...signupForm, password: event.target.value })}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={26} /> : <Eye size={26} />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-lg font-medium text-gray-700 block mb-1">Confirm Password</label>
              <div className="relative">
                <input
                  className="w-full border border-gray-300 rounded-xl px-6 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 pr-14"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={signupForm.confirmPassword}
                  onChange={(event) => setSignupForm({ ...signupForm, confirmPassword: event.target.value })}
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? <EyeOff size={26} /> : <Eye size={26} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-800 to-fuchsia-600 text-white font-bold text-xl py-3.5 rounded-xl mt-3 cursor-pointer hover:opacity-90 transition-opacity duration-200 active:scale-[0.98]"
            >
              Sign Up
            </button>

            <p className="text-center text-lg text-gray-500 mt-2">
              Already have an account?
              <Link to={'/'} className="text-purple-600 font-semibold ms-1 hover:underline">Login</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Signup;