import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Spinner from "../components/Spinner";

const LoginPage = () => {
    const navigate = useNavigate();

    const [mode, setMode] = useState("login"); // "login" or "register"
    const [phone, setPhone] = useState("");
    const [form, setForm] = useState({
        name: "",
        email: "",
        luggageCount: 0,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // 🔥 If already logged in — skip to home
    useEffect(() => {
        const passenger = localStorage.getItem("passenger");
        if (passenger) {
            localStorage.removeItem("sourceCity");
            navigate("/home");
        }
    }, []);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    };

    // 🔥 LOGIN — phone number only
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // Check if passenger exists by phone number
            const res = await api.get("/passengers");
            const existing = res.data.find(
                (p) => p.contactNumber === phone
            );

            if (!existing) {
                setError(
                    "No account found with this phone number. " +
                    "Please register first."
                );
                setLoading(false);
                return;
            }

            // ✅ Found — store passenger
            localStorage.setItem("passenger", JSON.stringify(existing));

            // Generate mock OTP
            const otp = Math.floor(1000 + Math.random() * 9000).toString();
            localStorage.setItem("otp", otp);
            alert(`Your OTP is: ${otp}\n\n(Mock OTP for testing)`);
            console.log("🔐 Your OTP is:", otp);

            navigate("/otp");

        } catch (err) {
            if (!err.response) {
                setError(
                    "Cannot connect to server. Make sure Spring Boot " +
                    "is running on port 8080."
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Something went wrong. Try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    // 🔥 REGISTER — full details
    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // Check if phone already exists
            const res = await api.get("/passengers");
            const existing = res.data.find(
                (p) => p.contactNumber === phone
            );

            if (existing) {
                setError(
                    "This phone number is already registered. " +
                    "Please login instead."
                );
                setLoading(false);
                return;
            }

            // ✅ Register new passenger
            const newPassenger = await api.post("/passengers", {
                name: form.name,
                contactNumber: phone,
                email: form.email,
                luggageCount: parseInt(form.luggageCount),
            });

            localStorage.setItem(
                "passenger",
                JSON.stringify(newPassenger.data)
            );

            // Generate mock OTP
            const otp = Math.floor(1000 + Math.random() * 9000).toString();
            localStorage.setItem("otp", otp);
            alert(`Your OTP is: ${otp}\n\n(Mock OTP for testing)`);
            console.log("🔐 Your OTP is:", otp);

            navigate("/otp");

        } catch (err) {
            if (!err.response) {
                setError(
                    "Cannot connect to server. Make sure Spring Boot " +
                    "is running on port 8080."
                );
            } else {
                setError(
                    err.response?.data?.message ||
                    "Something went wrong. Try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-950 flex items-center
                        justify-center px-4">
            <div className="w-full max-w-md bg-gray-900 rounded-2xl
                            shadow-xl p-8">

                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="text-4xl mb-2">🚖</div>
                    <h1 className="text-2xl font-bold text-yellow-400">
                        RidePool
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">
                        Share your ride, split the cost
                    </p>
                </div>

                {/* Toggle — Login / Register */}
                <div className="flex bg-gray-800 rounded-xl p-1 mb-6">
                    <button
                        type="button"
                        onClick={() => {
                            setMode("login");
                            setError("");
                        }}
                        className={`flex-1 py-2 rounded-lg text-sm 
                                    font-medium transition duration-200
                                    ${mode === "login"
                                        ? "bg-yellow-400 text-gray-900"
                                        : "text-gray-400 hover:text-white"
                                    }`}
                    >
                        Login
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setMode("register");
                            setError("");
                        }}
                        className={`flex-1 py-2 rounded-lg text-sm 
                                    font-medium transition duration-200
                                    ${mode === "register"
                                        ? "bg-yellow-400 text-gray-900"
                                        : "text-gray-400 hover:text-white"
                                    }`}
                    >
                        Register
                    </button>
                </div>

                {/* LOGIN FORM — phone only */}
                {mode === "login" && (
                    <form onSubmit={handleLogin} className="space-y-4">

                        <div>
                            <label className="text-gray-300 text-sm 
                                              mb-1 block">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => {
                                    setPhone(e.target.value);
                                    setError("");
                                }}
                                placeholder="9876543210"
                                required
                                maxLength={10}
                                className="w-full bg-gray-800 text-white
                                           rounded-lg px-4 py-3 text-sm
                                           border border-gray-700
                                           focus:outline-none
                                           focus:border-yellow-400"
                            />
                        </div>

                        {error && (
                            <div className="bg-red-900/30 border
                                            border-red-500 rounded-lg p-3">
                                <p className="text-red-400 text-sm 
                                              text-center">
                                    {error}
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-yellow-400 hover:bg-yellow-500
                                       text-gray-900 font-bold py-3 rounded-lg
                                       transition duration-200"
                        >
                            {loading ? <Spinner /> : "Send OTP"}
                        </button>

                        <p className="text-gray-600 text-xs text-center">
                            New user?{" "}
                            <button
                                type="button"
                                onClick={() => {
                                    setMode("register");
                                    setError("");
                                }}
                                className="text-yellow-400 hover:underline"
                            >
                                Register here
                            </button>
                        </p>

                    </form>
                )}

                {/* REGISTER FORM — full details */}
                {mode === "register" && (
                    <form onSubmit={handleRegister} className="space-y-4">

                        <div>
                            <label className="text-gray-300 text-sm 
                                              mb-1 block">
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Rahul Sharma"
                                required
                                className="w-full bg-gray-800 text-white
                                           rounded-lg px-4 py-3 text-sm
                                           border border-gray-700
                                           focus:outline-none
                                           focus:border-yellow-400"
                            />
                        </div>

                        <div>
                            <label className="text-gray-300 text-sm 
                                              mb-1 block">
                                Phone Number
                            </label>
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => {
                                    setPhone(e.target.value);
                                    setError("");
                                }}
                                placeholder="9876543210"
                                required
                                maxLength={10}
                                className="w-full bg-gray-800 text-white
                                           rounded-lg px-4 py-3 text-sm
                                           border border-gray-700
                                           focus:outline-none
                                           focus:border-yellow-400"
                            />
                        </div>

                        <div>
                            <label className="text-gray-300 text-sm 
                                              mb-1 block">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="rahul@gmail.com"
                                required
                                className="w-full bg-gray-800 text-white
                                           rounded-lg px-4 py-3 text-sm
                                           border border-gray-700
                                           focus:outline-none
                                           focus:border-yellow-400"
                            />
                        </div>

                        <div>
                            <label className="text-gray-300 text-sm 
                                              mb-1 block">
                                Luggage Count
                            </label>
                            <input
                                type="number"
                                name="luggageCount"
                                value={form.luggageCount}
                                onChange={handleChange}
                                min={0}
                                max={10}
                                required
                                className="w-full bg-gray-800 text-white
                                           rounded-lg px-4 py-3 text-sm
                                           border border-gray-700
                                           focus:outline-none
                                           focus:border-yellow-400"
                            />
                        </div>

                        {error && (
                            <div className="bg-red-900/30 border
                                            border-red-500 rounded-lg p-3">
                                <p className="text-red-400 text-sm 
                                              text-center">
                                    {error}
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-yellow-400 hover:bg-yellow-500
                                       text-gray-900 font-bold py-3 rounded-lg
                                       transition duration-200"
                        >
                            {loading ? <Spinner /> : "Register & Send OTP"}
                        </button>

                        <p className="text-gray-600 text-xs text-center">
                            Already have an account?{" "}
                            <button
                                type="button"
                                onClick={() => {
                                    setMode("login");
                                    setError("");
                                }}
                                className="text-yellow-400 hover:underline"
                            >
                                Login here
                            </button>
                        </p>

                    </form>
                )}

                <p className="text-gray-700 text-xs text-center mt-6">
                    Make sure Spring Boot is running on localhost:8080
                </p>

            </div>
        </div>
    );
};

export default LoginPage;