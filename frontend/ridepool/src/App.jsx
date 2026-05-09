import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import OtpPage from "./pages/OtpPage";
import HomePage from "./pages/HomePage";
import BookingPage from "./pages/BookingPage";
import RideStatusPage from "./pages/RideStatusPage";
import RideHistoryPage from "./pages/RideHistoryPage";
import LoginPage from "./pages/LoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLoginPage from "./pages/AdminLoginPage";
import DriverPage from "./pages/DriverPage";


const ProtectedRoute = ({ children }) => {
    const passenger = localStorage.getItem("passenger");
    return passenger ? children : <Navigate to="/" />;
};

const AdminRoute = ({ children }) => {
    const isAdmin = localStorage.getItem("isAdmin");
    return isAdmin ? children : <Navigate to="/admin-login" />;
};

const AnimatedRoutes = () => {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>

                {/* Public routes */}
                <Route path="/" element={<LoginPage />} />
                <Route path="/otp" element={<OtpPage />} />

                <Route
    path="/driver"
    element={
        <ProtectedRoute>
            <DriverPage />
        </ProtectedRoute>
    }
/>

                {/* Admin routes — hidden from regular users */}
                <Route path="/admin-login" element={<AdminLoginPage />} />
                <Route
                    path="/admin"
                    element={
                        <AdminRoute>
                            <AdminDashboard />
                        </AdminRoute>
                    }
                />

                {/* Protected passenger routes */}
                <Route
                    path="/home"
                    element={
                        <ProtectedRoute>
                            <HomePage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/book"
                    element={
                        <ProtectedRoute>
                            <BookingPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/ride/:rideId"
                    element={
                        <ProtectedRoute>
                            <RideStatusPage />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/history"
                    element={
                        <ProtectedRoute>
                            <RideHistoryPage />
                        </ProtectedRoute>
                    }
                />

                <Route path="*" element={<Navigate to="/" />} />

            </Routes>
        </AnimatePresence>
    );
};

const App = () => {
    return (
        <BrowserRouter>
            <AnimatedRoutes />
        </BrowserRouter>
    );
};

export default App;