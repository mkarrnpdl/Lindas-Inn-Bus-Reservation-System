import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/user/Login";
import Signup from "./pages/user/Signup";
// import PrivateRoutes from "./routes/PrivateRoutes";
import Dashboard from "./pages/user/Dashboard";
import Receipt from "./pages/user/Receipt";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login/>}/>
        <Route path="/signup" element={<Signup/>}/>
        <Route path="/dashboard" element={<Dashboard/>}/>
        <Route path="/receipt" element={<Receipt/>}/>
        <Route path="/admin" element={<AdminLogin/>}/>
        <Route path="/admin/dashboard" element={<AdminDashboard/>}/>
        {/* <Route element={<PrivateRoutes/>}>
          <Route path="/dashboard" element={<Dashboard/>}/>
        </Route> */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;