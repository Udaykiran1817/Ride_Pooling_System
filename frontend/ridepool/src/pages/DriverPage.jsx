import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import BackButton from "../components/BackButton";
import PageWrapper from "../components/PageWrapper";

const DriverPage = () => {
    const navigate = useNavigate();

    const [cabId, setCabId] = useState(
        localStorage.getItem("driverCabId") || ""
    );
    const [cabIdInput, setCabIdInput] = useState("");
    const [isOnline, setIsOnline] = useState(false);
    const [location, setLocation] = useState(null);
    const [address, setAddress] = useState("");
    const [accuracy, setAccuracy] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [updateCount, setUpdateCount] = useState(0);
    const [lastUpdated, setLastUpdated] = useState(null);

    const intervalRef = useRef(null);
    const watchRef = useRef(null);

    // 🔥 Cleanup on unmount
    useEffect(() => {
        return () => {
            stopSharing();
        };
    }, []);

    // 🔥 Get address from coordinates
    const reverseGeocode = async (lat, lon) => {
        try {
            const res = await fetch(
                "https://nominatim.openstreetmap.org/reverse" +
                "?lat=" + lat +
                "&lon=" + lon +
                "&format=json" +
                "&zoom=18",
                {
                    headers: {
                        "Accept-Language": "en",
                        "User-Agent": "RidePoolApp/1.0",
                    },
                }
            );
            const data = await res.json();
            const addr = data.address || {};
            const parts = [
                addr.road || addr.pedestrian,
                addr.neighbourhood || addr.suburb,
                addr.city || addr.town || addr.village,
            ].filter(Boolean);
            return parts.join(", ") || "Location updated";
        } catch {
            return "Location updated";
        }
    };

    // 🔥 Send location to backend
    const sendLocation = async (lat, lon, addr) => {
        try {
            await api.post("/cab-location/update", {
                cabId: parseInt(cabId),
                latitude: lat,
                longitude: lon,
                address: addr,
            });
            setLastUpdated(new Date().toLocaleTimeString());
            setUpdateCount((prev) => prev + 1);
            setMessage("");
        } catch (err) {
            const msg =
                err.response &&
                err.response.data &&
                err.response.data.message
                    ? err.response.data.message
                    : "Failed to update location.";
            setMessage(msg);
        }
    };

    // 🔥 Start sharing location
    const startSharing = () => {
        if (!cabId) {
            setError("Please enter your Cab ID first.");
            return;
        }

        setError("");
        setLoading(true);

        if (!navigator.geolocation) {
            setError("Geolocation not supported.");
            setLoading(false);
            return;
        }

        // Watch position — updates whenever driver moves
        watchRef.current = navigator.geolocation.watchPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                const acc = position.coords.accuracy;

                setLocation({ lat, lon });
                setAccuracy(acc);
                setLoading(false);
                setIsOnline(true);

                // Get address
                const addr = await reverseGeocode(lat, lon);
                setAddress(addr);

                // Send to backend immediately on first fix
                await sendLocation(lat, lon, addr);
            },
            (err) => {
                setError("Location error: " + err.message);
                setLoading(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0,
            }
        );

        // Also send every 5 seconds even if not moving
        intervalRef.current = setInterval(async () => {
            if (location) {
                const addr = await reverseGeocode(
                    location.lat,
                    location.lon
                );
                await sendLocation(location.lat, location.lon, addr);
            }
        }, 5000);
    };

    // 🔥 Stop sharing location
    const stopSharing = () => {
        if (watchRef.current) {
            navigator.geolocation.clearWatch(watchRef.current);
            watchRef.current = null;
        }
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
        setIsOnline(false);
    };

    // 🔥 Save cab ID
    const handleSaveCabId = (e) => {
        e.preventDefault();
        if (!cabIdInput.trim()) return;
        localStorage.setItem("driverCabId", cabIdInput);
        setCabId(cabIdInput);
        setError("");
    };

    return (
        <PageWrapper>
            <div className="min-h-screen bg-gray-950 px-4 py-8">
                <div className="max-w-md mx-auto">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <BackButton to="/home" label="Home" />
                        <h2 className="text-white text-lg font-bold">
                            Driver Mode
                        </h2>
                        {/* Online indicator */}
                        <div className="flex items-center gap-2">
                            <div className={`w-2.5 h-2.5 rounded-full
                                ${isOnline
                                    ? "bg-green-400 animate-pulse"
                                    : "bg-gray-600"
                                }`}
                            />
                            <span className={`text-xs font-medium
                                ${isOnline
                                    ? "text-green-400"
                                    : "text-gray-500"
                                }`}>
                                {isOnline ? "ONLINE" : "OFFLINE"}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-5">

                        {/* Cab ID Setup */}
                        {!cabId ? (
                            <motion.div
                                className="bg-gray-900 rounded-2xl p-5
                                           border border-gray-800"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <p className="text-gray-400 text-xs uppercase
                                              tracking-wider mb-4">
                                    Setup — Enter Your Cab ID
                                </p>
                                <form
                                    onSubmit={handleSaveCabId}
                                    className="space-y-3"
                                >
                                    <input
                                        type="number"
                                        value={cabIdInput}
                                        onChange={(e) =>
                                            setCabIdInput(e.target.value)
                                        }
                                        placeholder="Enter Cab ID (e.g. 1)"
                                        required
                                        className="w-full bg-gray-800
                                                   text-white rounded-lg
                                                   px-4 py-3 text-sm
                                                   border border-gray-700
                                                   focus:outline-none
                                                   focus:border-yellow-400"
                                    />
                                    <p className="text-gray-600 text-xs">
                                        Find your Cab ID from the admin
                                        dashboard under Cabs section.
                                    </p>
                                    <motion.button
                                        type="submit"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="w-full bg-yellow-400
                                                   hover:bg-yellow-500
                                                   text-gray-900 font-bold
                                                   py-3 rounded-lg
                                                   transition duration-200"
                                    >
                                        Save Cab ID
                                    </motion.button>
                                </form>
                            </motion.div>
                        ) : (

                            <>
                                {/* Cab ID display */}
                                <motion.div
                                    className="bg-gray-900 rounded-2xl p-4
                                               border border-gray-800
                                               flex items-center
                                               justify-between"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">🚖</span>
                                        <div>
                                            <p className="text-gray-500
                                                          text-xs">
                                                Cab ID
                                            </p>
                                            <p className="text-white
                                                          font-bold text-lg">
                                                #{cabId}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            stopSharing();
                                            localStorage.removeItem(
                                                "driverCabId"
                                            );
                                            setCabId("");
                                            setCabIdInput("");
                                        }}
                                        className="text-gray-600
                                                   hover:text-red-400
                                                   text-xs transition
                                                   duration-200"
                                    >
                                        Change
                                    </button>
                                </motion.div>

                                {/* Start / Stop Button */}
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                >
                                    {!isOnline ? (
                                        <motion.button
                                            onClick={startSharing}
                                            disabled={loading}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.97 }}
                                            className="w-full bg-green-500
                                                       hover:bg-green-400
                                                       text-white font-bold
                                                       py-5 rounded-2xl
                                                       text-lg transition
                                                       duration-200
                                                       disabled:opacity-50
                                                       flex items-center
                                                       justify-center gap-3"
                                        >
                                            {loading ? (
                                                <Spinner />
                                            ) : (
                                                <>
                                                    <span className="text-2xl">
                                                        📡
                                                    </span>
                                                    <span>
                                                        Go Online
                                                    </span>
                                                </>
                                            )}
                                        </motion.button>
                                    ) : (
                                        <motion.button
                                            onClick={stopSharing}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.97 }}
                                            className="w-full bg-red-500
                                                       hover:bg-red-400
                                                       text-white font-bold
                                                       py-5 rounded-2xl
                                                       text-lg transition
                                                       duration-200
                                                       flex items-center
                                                       justify-center gap-3"
                                        >
                                            <span className="text-2xl">⏹️</span>
                                            <span>Go Offline</span>
                                        </motion.button>
                                    )}
                                </motion.div>

                                {/* Location Card */}
                                <AnimatePresence>
                                    {isOnline && location && (
                                        <motion.div
                                            className="bg-gray-900 rounded-2xl
                                                       p-5 border border-gray-800
                                                       space-y-4"
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: 20 }}
                                        >
                                            <p className="text-gray-400
                                                          text-xs uppercase
                                                          tracking-wider">
                                                Live Location
                                            </p>

                                            {/* Address */}
                                            <div className="flex items-start
                                                            gap-3">
                                                <span className="text-2xl">
                                                    📍
                                                </span>
                                                <p className="text-white
                                                              text-sm
                                                              leading-relaxed">
                                                    {address ||
                                                        "Getting address..."}
                                                </p>
                                            </div>

                                            {/* Stats */}
                                            <div className="grid grid-cols-3
                                                            gap-3">
                                                <div className="bg-gray-800
                                                                rounded-xl p-3
                                                                text-center">
                                                    <p className="text-yellow-400
                                                                  text-lg
                                                                  font-bold">
                                                        {updateCount}
                                                    </p>
                                                    <p className="text-gray-500
                                                                  text-xs">
                                                        Updates
                                                    </p>
                                                </div>
                                                <div className="bg-gray-800
                                                                rounded-xl p-3
                                                                text-center">
                                                    <p className={`text-lg
                                                                   font-bold
                                                                   ${accuracy <= 20
                                                                    ? "text-green-400"
                                                                    : accuracy <= 50
                                                                    ? "text-yellow-400"
                                                                    : "text-red-400"
                                                                   }`}>
                                                        {Math.round(accuracy)}m
                                                    </p>
                                                    <p className="text-gray-500
                                                                  text-xs">
                                                        Accuracy
                                                    </p>
                                                </div>
                                                <div className="bg-gray-800
                                                                rounded-xl p-3
                                                                text-center">
                                                    <p className="text-green-400
                                                                  text-xs
                                                                  font-bold">
                                                        {lastUpdated || "--"}
                                                    </p>
                                                    <p className="text-gray-500
                                                                  text-xs">
                                                        Last sync
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Coordinates */}
                                            <div className="bg-gray-800
                                                            rounded-xl p-3">
                                                <p className="text-gray-500
                                                              text-xs
                                                              font-mono
                                                              text-center">
                                                    {location.lat.toFixed(6)},
                                                    {" "}
                                                    {location.lon.toFixed(6)}
                                                </p>
                                            </div>

                                            {/* Live Map */}
                                            <div className="rounded-xl
                                                            overflow-hidden
                                                            h-48 border
                                                            border-gray-700">
                                                <iframe
                                                    title="driver-location"
                                                    width="100%"
                                                    height="100%"
                                                    src={
                                                        "https://www.openstreetmap.org/export/embed.html" +
                                                        "?bbox=" +
                                                        (location.lon - 0.005) +
                                                        "," +
                                                        (location.lat - 0.005) +
                                                        "," +
                                                        (location.lon + 0.005) +
                                                        "," +
                                                        (location.lat + 0.005) +
                                                        "&layer=mapnik" +
                                                        "&marker=" +
                                                        location.lat +
                                                        "," +
                                                        location.lon
                                                    }
                                                    style={{ border: "none" }}
                                                />
                                            </div>

                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Error / Message */}
                                {error && (
                                    <motion.div
                                        className="bg-red-900/30 border
                                                   border-red-500 rounded-lg
                                                   p-3"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    >
                                        <p className="text-red-400 text-sm
                                                      text-center">
                                            {error}
                                        </p>
                                    </motion.div>
                                )}

                                {message && (
                                    <motion.div
                                        className="bg-yellow-400/10 border
                                                   border-yellow-400/30
                                                   rounded-lg p-3"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                    >
                                        <p className="text-yellow-400 text-sm
                                                      text-center">
                                            {message}
                                        </p>
                                    </motion.div>
                                )}

                                {/* Instructions */}
                                {!isOnline && (
                                    <motion.div
                                        className="bg-gray-900 rounded-2xl
                                                   p-5 border border-gray-800"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        <p className="text-gray-400 text-xs
                                                      uppercase tracking-wider
                                                      mb-3">
                                            How It Works
                                        </p>
                                        <div className="space-y-3">
                                            {[
                                                {
                                                    icon: "📡",
                                                    text: "Tap Go Online to start sharing your location"
                                                },
                                                {
                                                    icon: "🔄",
                                                    text: "Your GPS is sent to the server every 5 seconds"
                                                },
                                                {
                                                    icon: "👤",
                                                    text: "Passengers can see your live location on the map"
                                                },
                                                {
                                                    icon: "⏹️",
                                                    text: "Tap Go Offline when your shift ends"
                                                },
                                            ].map((item, i) => (
                                                <div key={i}
                                                     className="flex items-start
                                                                gap-3">
                                                    <span className="text-lg">
                                                        {item.icon}
                                                    </span>
                                                    <p className="text-gray-500
                                                                  text-sm">
                                                        {item.text}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}

                            </>
                        )}
                    </div>
                </div>
            </div>
        </PageWrapper>
    );
};

export default DriverPage;