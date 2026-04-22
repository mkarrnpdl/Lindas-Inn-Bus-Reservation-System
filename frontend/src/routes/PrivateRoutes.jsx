import { useState, useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";

const BACKEND_PORT = import.meta.env.VITE_BACKEND_API_PORT;

const PrivateRoutes = () => {
  const [isAuthorized, setIsAuthorized] = useState(null);
  const [userProfile, setuserProfile] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) {
      setIsAuthorized(false);
      return;
    }

    // Call your backend verification endpoint
    fetch(`${BACKEND_PORT}/api/protected`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.valid) {
          setIsAuthorized(true);
          setuserProfile(data.user);
        } else {
          setIsAuthorized(false);
        }
      })
      .catch(() => setIsAuthorized(false));
  }, []);

  if (isAuthorized === null) {
    return <p>Loading...</p>;
  }

  return isAuthorized ? <Outlet context={{userProfile}}/> : <Navigate to="/" />;
};

export default PrivateRoutes;