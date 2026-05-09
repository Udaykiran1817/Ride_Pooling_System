import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Spinner from "../components/Spinner";

const ProfilePage = () => {
    const navigate = useNavigate();
    const passenger = JSON.parse(localStorage.getItem("passenger") || "{}");

    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({
        name: passenger.name || "",
        email: passenger.email || "",
        luggageCount: passenger.luggageCount || 0,
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setMessage("");
        setError("");
    };

    const handleLogout = () => {
        localStorage.removeItem("passenger");
        localStorage.removeItem("sourceCity");
        localStorage.removeItem("currentRide");
        localStorage.removeItem("isAdmin");
        localStorage.removeItem("otp");
        navigate("/");
    };

    return (
        <div className="min-h-screen bg-gray-950 px-4 py-8">
            <div className="max-w-md mx-auto">

                {/* Header */}
                <div className="flex items-center gap-3 mb-8">
                    <button
                        onClick={() => navigate("/home")}
                        className="text-gray-400 hover:text-yellow-400
                                   transition duration-200 text-xl"
                    >
                        ←
                    </button>
                    <h2 className="text-white text-xl font-bold">
                        Profile
                    </h2>
                </div>

                {/* Avatar */}
                <div className="text-center mb-6">
                    <div className="w-20 h-20 bg-yellow-400 rounded-full
                                    flex items-center justify-center
                                    text-3xl font-bold text-gray-900
                                    mx-auto mb-3">
                        {passenger.name?.charAt(0).toUpperCase()}
                    </div>
                    <p className="text-white text-lg font-bold">
                        {passenger.name}
                    </p>
                    <p className="text-gray-500 text-sm">
                        {passenger.contactNumber}
                    </p>
                </div>

                {/* Profile Details */}
                <div className="bg-gray-900 rounded-2xl p-5
                                border border-gray-800 mb-5">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-gray-400 text-xs uppercase
                                      tracking-wider">
                            Account Details
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center
                                        py-3 border-b border-gray-800">
                            <span className="text-gray-400 text-sm">
                                Full Name
                            </span>
                            <span className="text-white text-sm font-medium">
                                {passenger.name}
                            </span>
                        </div>
                        <div className="flex justify-between items-center
                                        py-3 border-b border-gray-800">
                            <span className="text-gray-400 text-sm">
                                Phone
                            </span>
                            <span className="text-white text-sm font-medium">
                                {passenger.contactNumber}
                            </span>
                        </div>
                        <div className="flex justify-between items-center
                                        py-3 border-b border-gray-800">
                            <span className="text-gray-400 text-sm">
                                Email
                            </span>
                            <span className="text-white text-sm font-medium">
                                {passenger.email}
                            </span>
                        </div>
                        <div className="flex justify-between items-center
                                        py-3">
                            <span className="text-gray-400 text-sm">
                                Luggage Count
                            </span>
                            <span className="text-white text-sm font-medium">
                                {passenger.luggageCount} bags
                            </span>
                        </div>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="bg-gray-900 rounded-2xl p-5
                                border border-gray-800 mb-5 space-y-2">
                    <p className="text-gray-400 text-xs uppercase
                                  tracking-wider mb-4">
                        Quick Links
                    </p>

                    <button
                        onClick={() => navigate("/history")}
                        className="w-full flex items-center justify-between
                                   p-3 rounded-xl hover:bg-gray-800
                                   transition duration-200"
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-xl">📋</span>
                            <span className="text-white text-sm">
                                Ride History
                            </span>
                        </div>
                        <span className="text-gray-500">→</span>
                    </button>

                    <button
                        onClick={() => navigate("/book")}
                        className="w-full flex items-center justify-between
                                   p-3 rounded-xl hover:bg-gray-800
                                   transition duration-200"
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-xl">🚖</span>
                            <span className="text-white text-sm">
                                Book a Ride
                            </span>
                        </div>
                        <span className="text-gray-500">→</span>
                    </button>

                    <button
                        onClick={() => {
                            localStorage.setItem("isAdmin", "true");
                            navigate("/admin");
                        }}
                        className="w-full flex items-center justify-between
                                   p-3 rounded-xl hover:bg-gray-800
                                   transition duration-200"
                    >
                        <div className="flex items-center gap-3">
                            <span className="text-xl">⚙️</span>
                            <span className="text-white text-sm">
                                Admin Dashboard
                            </span>
                        </div>
                        <span className="text-gray-500">→</span>
                    </button>
                </div>

                {/* Logout */}
                <button
                    onClick={handleLogout}
                    className="w-full bg-red-900/30 hover:bg-red-900/50
                               text-red-400 font-bold py-4 rounded-2xl
                               border border-red-900
                               transition duration-200"
                >
                    Logout
                </button>

            </div>
        </div>
    );
};

export default ProfilePage;