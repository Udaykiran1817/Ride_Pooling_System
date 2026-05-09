import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageWrapper from "../components/PageWrapper";
import BackButton from "../components/BackButton";
import Spinner from "../components/Spinner";

// 🔐 Change this to your own secret password
const ADMIN_PASSWORD = "ridepool@admin123";

const AdminLoginPage = () => {
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [shaking, setShaking] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // If already admin — skip to dashboard
    useEffect(() => {
        if (localStorage.getItem("isAdmin")) {
            navigate("/admin");
        }
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // Simulate a small delay for UX
        await new Promise((res) => setTimeout(res, 600));

        if (password === ADMIN_PASSWORD) {
            localStorage.setItem("isAdmin", "true");
            navigate("/admin");
        } else {
            setShaking(true);
            setError("Incorrect password. Access denied.");
            setPassword("");
            setTimeout(() => setShaking(false), 500);
        }

        setLoading(false);
    };

    return (
        <PageWrapper>
            <div className="min-h-screen bg-gray-950 flex items-center
                            justify-center px-4">
                <div className="w-full max-w-sm">

                    {/* Back Button */}
                    <div className="mb-6">
                        <BackButton to="/" label="Back to Login" />
                    </div>

                    <motion.div
                        className="bg-gray-900 rounded-2xl shadow-xl p-8
                                   border border-gray-800"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Icon */}
                        <div className="text-center mb-6">
                            <motion.div
                                className="text-5xl mb-3"
                                animate={{ rotate: [0, -10, 10, -10, 0] }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                            >
                                🔒
                            </motion.div>
                            <h2 className="text-xl font-bold text-white">
                                Admin Access
                            </h2>
                            <p className="text-gray-500 text-sm mt-1">
                                Restricted area — authorised personnel only
                            </p>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-4">

                            {/* Password Input */}
                            <motion.div
                                animate={shaking ? {
                                    x: [0, -10, 10, -10, 10, 0]
                                } : {}}
                                transition={{ duration: 0.4 }}
                            >
                                <label className="text-gray-400 text-sm
                                                  mb-1 block">
                                    Admin Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            setError("");
                                        }}
                                        placeholder="Enter admin password"
                                        required
                                        autoFocus
                                        className="w-full bg-gray-800 text-white
                                                   rounded-lg px-4 py-3 text-sm
                                                   border border-gray-700
                                                   focus:outline-none
                                                   focus:border-yellow-400
                                                   pr-12"
                                    />
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="absolute right-3 top-1/2
                                                   -translate-y-1/2
                                                   text-gray-500
                                                   hover:text-gray-300
                                                   text-lg"
                                    >
                                        {showPassword ? "🙈" : "👁️"}
                                    </button>
                                </div>
                            </motion.div>

                            {/* Error */}
                            {error && (
                                <motion.div
                                    className="bg-red-900/30 border
                                               border-red-500 rounded-lg p-3"
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <p className="text-red-400 text-sm
                                                  text-center">
                                        {error}
                                    </p>
                                </motion.div>
                            )}

                            {/* Submit */}
                            <motion.button
                                type="submit"
                                disabled={loading || !password}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                className="w-full bg-yellow-400
                                           hover:bg-yellow-500
                                           text-gray-900 font-bold py-3
                                           rounded-lg transition duration-200
                                           disabled:opacity-50"
                            >
                                {loading ? <Spinner /> : "Access Dashboard"}
                            </motion.button>

                        </form>

                        {/* Hint */}
                        <p className="text-gray-700 text-xs text-center mt-6">
                            This page is not linked from the app.
                            Access via direct URL only.
                        </p>

                    </motion.div>
                </div>
            </div>
        </PageWrapper>
    );
};

export default AdminLoginPage;