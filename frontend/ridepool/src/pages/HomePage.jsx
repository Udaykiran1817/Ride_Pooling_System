import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Spinner from "../components/Spinner";
import PageWrapper from "../components/PageWrapper";
import { motion } from "framer-motion";

const HomePage = () => {
    const navigate = useNavigate();
    const passenger = JSON.parse(localStorage.getItem("passenger") || "{}");

    const [location, setLocation] = useState(null);
    const [locationName, setLocationName] = useState("");
    const [fullAddress, setFullAddress] = useState("");
    const [locating, setLocating] = useState(true);
    const [locationError, setLocationError] = useState("");
    const [activeTab, setActiveTab] = useState("home");

    // 🔥 Guard
    useEffect(() => {
        if (!passenger?.id) navigate("/");
    }, []);

    // 🔥 Detect precise location
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude, accuracy } = position.coords;
                    setLocation({ latitude, longitude, accuracy });

                    try {
                        const res = await fetch(
                            `https://nominatim.openstreetmap.org/reverse` +
                            `?lat=${latitude}` +
                            `&lon=${longitude}` +
                            `&format=json` +
                            `&addressdetails=1` +
                            `&zoom=18`,  // zoom=18 gives street level detail
                            {
                                headers: {
                                    "Accept-Language": "en",
                                    "User-Agent": "RidePoolApp/1.0"
                                }
                            }
                        );
                        const data = await res.json();
                        const addr = data.address;

                        // Build precise address from most specific to least
                        const parts = [
                            addr.house_number,
                            addr.road || addr.pedestrian || addr.footway,
                            addr.neighbourhood || addr.suburb || addr.quarter,
                            addr.city_district || addr.county,
                            addr.city || addr.town || addr.village,
                            addr.state,
                        ].filter(Boolean); // remove empty parts

                        // Short name for display — street + area
                        const shortName = [
                            addr.road ||
                            addr.pedestrian ||
                            addr.neighbourhood ||
                            addr.suburb,
                            addr.city ||
                            addr.town ||
                            addr.village,
                        ]
                            .filter(Boolean)
                            .join(", ");

                        // Full address for cab driver
                        const full = parts.join(", ");

                        setLocationName(shortName || full);
                        setFullAddress(full);

                    } catch {
                        setLocationName("Location detected");
                        setFullAddress(
                            `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
                        );
                    }

                    setLocating(false);
                },
                (err) => {
                    switch (err.code) {
                        case err.PERMISSION_DENIED:
                            setLocationError(
                                "Location permission denied. " +
                                "Please allow location access in " +
                                "your browser settings."
                            );
                            break;
                        case err.POSITION_UNAVAILABLE:
                            setLocationError(
                                "Location unavailable. " +
                                "Please check your GPS."
                            );
                            break;
                        case err.TIMEOUT:
                            setLocationError(
                                "Location request timed out. " +
                                "Please try again."
                            );
                            break;
                        default:
                            setLocationError(
                                "Could not detect location."
                            );
                    }
                    setLocating(false);
                },
                {
                    enableHighAccuracy: true,  // ✅ forces GPS instead of WiFi
                    timeout: 15000,            // wait up to 15 seconds
                    maximumAge: 0              // never use cached location
                }
            );
        } else {
            setLocationError("Geolocation not supported by your browser.");
            setLocating(false);
        }
    }, []);

    // 🔥 Handle book ride — pass full address to booking page
    const handleBookRide = () => {
        if (!location) return;
        localStorage.removeItem("sourceCity");
        localStorage.removeItem("fullAddress");
        localStorage.setItem("sourceCity", locationName);
        localStorage.setItem("fullAddress", fullAddress);
        navigate("/book");
    };

    // 🔥 Logout
    const handleLogout = () => {
        localStorage.removeItem("passenger");
        localStorage.removeItem("sourceCity");
        localStorage.removeItem("fullAddress");
        localStorage.removeItem("currentRide");
        localStorage.removeItem("isAdmin");
        localStorage.removeItem("otp");
        navigate("/");
    };

    return (
        <PageWrapper>
            <div className="min-h-screen bg-gray-950 flex flex-col">

                {/* Header */}
                <div className="px-4 pt-8 pb-4 max-w-md mx-auto w-full">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-yellow-400 text-xl font-bold">
                                🚖 RidePool
                            </h1>
                            <p className="text-gray-400 text-sm">
                                Hello, {passenger.name} 👋
                            </p>
                        </div>
                        <motion.div
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setActiveTab("profile")}
                            className="w-10 h-10 rounded-full bg-yellow-400
                                       flex items-center justify-center
                                       text-gray-900 font-bold text-lg
                                       cursor-pointer"
                        >
                            {passenger.name?.charAt(0).toUpperCase()}
                        </motion.div>
                    </div>
                </div>

                

                {/* Tab Content */}
                <div className="flex-1 px-4 max-w-md mx-auto w-full
                                overflow-y-auto pb-24">

                    {/* ==================== HOME TAB ==================== */}
                    {activeTab === "home" && (
                        <div className="space-y-5">

                            {/* Location Card */}
                            <motion.div
                                className="bg-gray-900 rounded-2xl p-5
                                           border border-gray-800"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <p className="text-gray-500 text-xs uppercase
                                              tracking-wider mb-3">
                                    Your Current Location
                                </p>

                                {locating ? (
                                    <div className="flex items-center gap-3">
                                        <Spinner />
                                        <div>
                                            <p className="text-gray-400 text-sm">
                                                Detecting precise location...
                                            </p>
                                            <p className="text-gray-600 text-xs">
                                                Using GPS for accuracy
                                            </p>
                                        </div>
                                    </div>
                                ) : locationError ? (
                                    <div className="space-y-2">
                                        <p className="text-red-400 text-sm">
                                            ❌ {locationError}
                                        </p>
                                        <button
                                            onClick={() =>
                                                window.location.reload()
                                            }
                                            className="text-yellow-400 text-xs
                                                       underline"
                                        >
                                            Try again
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">

                                        {/* Main address */}
                                        <div className="flex items-start
                                                        gap-3">
                                            <span className="text-2xl mt-0.5">
                                                📍
                                            </span>
                                            <div className="flex-1">
                                                <p className="text-white
                                                              font-semibold
                                                              text-base">
                                                    {locationName}
                                                </p>
                                                <p className="text-gray-400
                                                              text-xs mt-1
                                                              leading-relaxed">
                                                    {fullAddress}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Accuracy and coordinates */}
                                        <div className="bg-gray-800 rounded-xl
                                                        p-3 space-y-2">
                                            <div className="flex justify-between
                                                            items-center">
                                                <span className="text-gray-500
                                                                 text-xs">
                                                    GPS Accuracy
                                                </span>
                                                <span className={`text-xs
                                                                  font-medium
                                                                  px-2 py-0.5
                                                                  rounded-full
                                                                  ${location?.accuracy <= 20
                                                                    ? "text-green-400 bg-green-400/10"
                                                                    : location?.accuracy <= 50
                                                                    ? "text-yellow-400 bg-yellow-400/10"
                                                                    : "text-red-400 bg-red-400/10"
                                                                  }`}>
                                                    {location?.accuracy <= 20
                                                        ? "✅ High"
                                                        : location?.accuracy <= 50
                                                        ? "⚠️ Medium"
                                                        : "❌ Low"
                                                    } ({Math.round(
                                                        location?.accuracy
                                                    )}m)
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500
                                                                 text-xs">
                                                    Coordinates
                                                </span>
                                                <span className="text-gray-400
                                                                 text-xs
                                                                 font-mono">
                                                    {location?.latitude.toFixed(6)},
                                                    {location?.longitude.toFixed(6)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Low accuracy warning */}
                                        {location?.accuracy > 50 && (
                                            <motion.div
                                                className="bg-yellow-400/10
                                                           border
                                                           border-yellow-400/30
                                                           rounded-xl p-3"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                            >
                                                <p className="text-yellow-400
                                                              text-xs">
                                                    ⚠️ Low GPS accuracy detected.
                                                    Move to an open area or
                                                    enable WiFi for better
                                                    precision.
                                                </p>
                                                <button
                                                    onClick={() =>
                                                        window.location.reload()
                                                    }
                                                    className="text-yellow-400
                                                               text-xs underline
                                                               mt-1"
                                                >
                                                    Retry location
                                                </button>
                                            </motion.div>
                                        )}

                                    </div>
                                )}
                            </motion.div>

                            {/* Book Ride CTA */}
                            <motion.button
                                onClick={handleBookRide}
                                disabled={locating || !!locationError}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.97 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="w-full bg-yellow-400
                                           hover:bg-yellow-500
                                           text-gray-900 font-bold py-5
                                           rounded-2xl text-lg
                                           transition duration-200
                                           disabled:opacity-50
                                           disabled:cursor-not-allowed
                                           flex items-center
                                           justify-center gap-3"
                            >
                                <span className="text-2xl">🚖</span>
                                <span>Book a Ride</span>
                            </motion.button>

                            {/* Quick Actions */}
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    {
                                        icon: "📋",
                                        title: "Ride History",
                                        desc: "View past rides",
                                        action: () => navigate("/history"),
                                    },
                                    {
                                        icon: "👤",
                                        title: "My Profile",
                                        desc: "View details",
                                        action: () => setActiveTab("profile"),
                                    },
                                    {
                                        icon: "💬",
                                        title: "Support",
                                        desc: "Help & FAQ",
                                        action: () => setActiveTab("support"),
                                    },
                                    {
                                        icon: "🗺️",
                                        title: "Active Ride",
                                        desc: "Track your ride",
                                        action: () => {
                                            const currentRide = localStorage
                                                .getItem("currentRide");
                                            if (currentRide) {
                                                const ride = JSON.parse(
                                                    currentRide
                                                );
                                                navigate(`/ride/${ride.poolId}`);
                                            } else {
                                                navigate("/history");
                                            }
                                        },
                                    },
                                ].map((item, index) => (
                                    <motion.button
                                        key={item.title}
                                        onClick={item.action}
                                        whileHover={{ scale: 1.03 }}
                                        whileTap={{ scale: 0.97 }}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            delay: 0.1 + index * 0.05
                                        }}
                                        className="bg-gray-900 hover:bg-gray-800
                                                   border border-gray-800
                                                   hover:border-yellow-400/30
                                                   rounded-2xl p-5 text-left
                                                   transition duration-200"
                                    >
                                        <div className="text-2xl mb-2">
                                            {item.icon}
                                        </div>
                                        <p className="text-white font-medium
                                                      text-sm">
                                            {item.title}
                                        </p>
                                        <p className="text-gray-500 text-xs
                                                      mt-1">
                                            {item.desc}
                                        </p>
                                    </motion.button>
                                ))}
                            </div>

                            {/* How it works */}
                            <motion.div
                                className="bg-gray-900 rounded-2xl p-5
                                           border border-gray-800"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <p className="text-gray-400 text-xs uppercase
                                              tracking-wider mb-4">
                                    How RidePool Works
                                </p>
                                <div className="space-y-4">
                                    {[
                                        {
                                            icon: "📍",
                                            title: "Share your location",
                                            desc: "We detect your exact street address automatically"
                                        },
                                        {
                                            icon: "🗺️",
                                            title: "Enter destination",
                                            desc: "We calculate real road distance and fare"
                                        },
                                        {
                                            icon: "🚖",
                                            title: "Get pooled",
                                            desc: "Share ride with others going the same way"
                                        },
                                        {
                                            icon: "💰",
                                            title: "Save money",
                                            desc: "Split the fare with co-passengers"
                                        },
                                    ].map((step, index) => (
                                        <motion.div
                                            key={index}
                                            className="flex items-start gap-3"
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{
                                                delay: 0.3 + index * 0.1
                                            }}
                                        >
                                            <div className="w-8 h-8 rounded-full
                                                            bg-yellow-400/10
                                                            flex items-center
                                                            justify-center
                                                            text-base
                                                            flex-shrink-0">
                                                {step.icon}
                                            </div>
                                            <div>
                                                <p className="text-white
                                                              text-sm
                                                              font-medium">
                                                    {step.title}
                                                </p>
                                                <p className="text-gray-500
                                                              text-xs">
                                                    {step.desc}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>

                        </div>
                    )}

                    {/* =================== PROFILE TAB =================== */}
                    {activeTab === "profile" && (
                        <motion.div
                            className="space-y-5"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >

                            {/* Avatar */}
                            <div className="bg-gray-900 rounded-2xl p-6
                                            border border-gray-800
                                            text-center">
                                <motion.div
                                    className="w-20 h-20 rounded-full
                                               bg-yellow-400 flex items-center
                                               justify-center text-gray-900
                                               font-bold text-3xl mx-auto mb-3"
                                    whileHover={{ scale: 1.05 }}
                                >
                                    {passenger.name?.charAt(0).toUpperCase()}
                                </motion.div>
                                <h2 className="text-white text-xl font-bold">
                                    {passenger.name}
                                </h2>
                                <p className="text-gray-500 text-sm mt-1">
                                    Passenger #{passenger.id}
                                </p>
                            </div>

                            {/* Profile Details */}
                            <div className="bg-gray-900 rounded-2xl p-5
                                            border border-gray-800">
                                <p className="text-gray-400 text-xs uppercase
                                              tracking-wider mb-4">
                                    Account Details
                                </p>
                                <div className="space-y-4">
                                    {[
                                        {
                                            icon: "👤",
                                            label: "Full Name",
                                            value: passenger.name,
                                        },
                                        {
                                            icon: "📞",
                                            label: "Phone Number",
                                            value: passenger.contactNumber,
                                        },
                                        {
                                            icon: "✉️",
                                            label: "Email",
                                            value: passenger.email,
                                        },
                                        {
                                            icon: "🧳",
                                            label: "Luggage Count",
                                            value: `${passenger.luggageCount} bags`,
                                        },
                                    ].map((item, index) => (
                                        <motion.div
                                            key={item.label}
                                            className={`flex items-center
                                                        gap-3 pb-3
                                                        ${index < 3
                                                            ? "border-b border-gray-800"
                                                            : ""
                                                        }`}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{
                                                delay: index * 0.08
                                            }}
                                        >
                                            <span className="text-xl">
                                                {item.icon}
                                            </span>
                                            <div>
                                                <p className="text-gray-500
                                                              text-xs">
                                                    {item.label}
                                                </p>
                                                <p className="text-white
                                                              text-sm
                                                              font-medium">
                                                    {item.value}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>

                            {/* Current Location in Profile */}
                            {fullAddress && (
                                <div className="bg-gray-900 rounded-2xl p-5
                                                border border-gray-800">
                                    <p className="text-gray-400 text-xs
                                                  uppercase tracking-wider mb-3">
                                        Current Location
                                    </p>
                                    <div className="flex items-start gap-3">
                                        <span className="text-xl">📍</span>
                                        <p className="text-gray-300 text-sm
                                                      leading-relaxed">
                                            {fullAddress}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Quick Links */}
                            <div className="bg-gray-900 rounded-2xl p-5
                                            border border-gray-800 space-y-1">
                                <p className="text-gray-400 text-xs uppercase
                                              tracking-wider mb-3">
                                    Quick Actions
                                </p>
                                {[
                                    {
                                        icon: "📋",
                                        label: "View Ride History",
                                        action: () => navigate("/history"),
                                        color: "text-white",
                                    },
                                    {
                                        icon: "🚖",
                                        label: "Book a Ride",
                                        action: handleBookRide,
                                        color: "text-white",
                                    },
                                    {
                                        icon: "🚪",
                                        label: "Logout",
                                        action: handleLogout,
                                        color: "text-red-400",
                                    },
                                ].map((item, index) => (
                                    <motion.button
                                        key={item.label}
                                        onClick={item.action}
                                        whileHover={{ x: 4 }}
                                        whileTap={{ scale: 0.98 }}
                                        className={`w-full flex items-center
                                                    gap-3 py-3
                                                    ${index < 2
                                                        ? "border-b border-gray-800"
                                                        : ""
                                                    }
                                                    text-left transition
                                                    duration-200
                                                    ${item.color}`}
                                    >
                                        <span className="text-lg">
                                            {item.icon}
                                        </span>
                                        <span className="text-sm">
                                            {item.label}
                                        </span>
                                        <span className="ml-auto
                                                         text-gray-600">
                                            →
                                        </span>
                                    </motion.button>
                                ))}
                            </div>

                        </motion.div>
                    )}

                    {/* =================== SUPPORT TAB =================== */}
                    {activeTab === "support" && (
                        <motion.div
                            className="space-y-5"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="bg-gray-900 rounded-2xl p-5
                                            border border-gray-800">
                                <p className="text-gray-400 text-xs uppercase
                                              tracking-wider mb-4">
                                    Frequently Asked Questions
                                </p>
                                <div className="space-y-4">
                                    {[
                                        {
                                            q: "How does ride pooling work?",
                                            a: "When you book a ride, the system checks for existing rides going the same route. If found, you are added to that pool and share the cab."
                                        },
                                        {
                                            q: "How is the fare calculated?",
                                            a: "Fare is calculated at ₹12 per km based on real road distance."
                                        },
                                        {
                                            q: "How accurate is my location?",
                                            a: "We use GPS with high accuracy mode to detect your exact street address including house number, road name and area."
                                        },
                                        {
                                            q: "Can I cancel my ride?",
                                            a: "Yes, you can cancel any ASSIGNED ride from the Ride Status page."
                                        },
                                        {
                                            q: "What if no cab is available?",
                                            a: "If no cab is available, the system cancels the request automatically and notifies you."
                                        },
                                    ].map((faq, index) => (
                                        <motion.div
                                            key={index}
                                            className="pb-4 border-b
                                                       border-gray-800
                                                       last:border-0 last:pb-0"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                delay: index * 0.08
                                            }}
                                        >
                                            <p className="text-white text-sm
                                                          font-medium mb-1">
                                                {faq.q}
                                            </p>
                                            <p className="text-gray-500 text-xs
                                                          leading-relaxed">
                                                {faq.a}
                                            </p>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>

                            {/* Contact */}
                            <div className="bg-gray-900 rounded-2xl p-5
                                            border border-gray-800">
                                <p className="text-gray-400 text-xs uppercase
                                              tracking-wider mb-4">
                                    Contact Support
                                </p>
                                {[
                                    { icon: "✉️", value: "support@ridepool.com" },
                                    { icon: "📞", value: "1800-RIDEPOOL (toll free)" },
                                    { icon: "🕐", value: "Available 24/7" },
                                ].map((item) => (
                                    <div key={item.value}
                                         className="flex items-center
                                                    gap-3 mb-3 last:mb-0">
                                        <span className="text-xl">
                                            {item.icon}
                                        </span>
                                        <p className="text-white text-sm">
                                            {item.value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                        </motion.div>
                    )}

                </div>

                {/* Bottom Navigation */}
                <div className="fixed bottom-0 left-0 right-0
                                bg-gray-900 border-t border-gray-800
                                px-4 py-3">
                    <div className="max-w-md mx-auto flex justify-around">
                        {[
                            { tab: "home", icon: "🏠", label: "Home" },
                            {
                                tab: "history",
                                icon: "📋",
                                label: "History",
                                route: "/history"
                            },
                            { tab: "profile", icon: "👤", label: "Profile" },
                            { tab: "support", icon: "💬", label: "Support" },
                        ].map((item) => (
                            <motion.button
                                key={item.tab}
                                onClick={() => {
                                    if (item.route) {
                                        navigate(item.route);
                                    } else {
                                        setActiveTab(item.tab);
                                    }
                                }}
                                whileTap={{ scale: 0.9 }}
                                className={`flex flex-col items-center gap-1
                                            transition duration-200
                                            ${activeTab === item.tab
                                                ? "text-yellow-400"
                                                : "text-gray-600 hover:text-gray-400"
                                            }`}
                            >
                                <span className="text-xl">{item.icon}</span>
                                <span className="text-xs font-medium">
                                    {item.label}
                                </span>
                            </motion.button>
                        ))}
                    </div>
                </div>

            </div>
        </PageWrapper>
    );
};

export default HomePage;