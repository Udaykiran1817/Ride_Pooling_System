import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import BackButton from "../components/BackButton";
import PageWrapper from "../components/PageWrapper";
const RideStatusPage = () => {
    const navigate = useNavigate();
    const { rideId } = useParams();
    const currentRide = JSON.parse(
        localStorage.getItem("currentRide") || "{}"
    );

    const [rideRequest, setRideRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [driverLocation, setDriverLocation] = useState(null);
const [driverAddress, setDriverAddress] = useState("");
const locationIntervalRef = useRef(null);

// Add this function inside the component
const fetchDriverLocation = async (cabId) => {
    if (!cabId) return;
    try {
        const res = await api.get("/cab-location/" + cabId);
        setDriverLocation({
            lat: res.data.latitude,
            lon: res.data.longitude,
        });
        setDriverAddress(res.data.address || "");
    } catch {
        // Driver location not available yet
    }
};

// Update the useEffect to also fetch driver location
useEffect(() => {
    fetchRideStatus();
    const interval = setInterval(fetchRideStatus, 10000);
    return () => clearInterval(interval);
}, [rideId]);

// Add another useEffect to fetch driver location when ride is assigned
useEffect(() => {
    if (rideRequest && rideRequest.status === "ASSIGNED") {
        const cabId = currentRide.poolId;
        fetchDriverLocation(cabId);
        locationIntervalRef.current = setInterval(() => {
            fetchDriverLocation(cabId);
        }, 5000);
    }
    return () => {
        if (locationIntervalRef.current) {
            clearInterval(locationIntervalRef.current);
        }
    };
}, [rideRequest]);

    const fetchRideStatus = async () => {
        try {
            const res = await api.get(`/ride-requests/${rideId}`);
            setRideRequest(res.data);
        } catch {
            setError("Could not fetch ride status.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRideStatus();
        const interval = setInterval(fetchRideStatus, 10000);
        return () => clearInterval(interval);
    }, [rideId]);

    const handleComplete = async () => {
        setActionLoading(true);
        setError("");
        try {
            await api.post(`/rides/complete/${rideId}`);
            setMessage("Ride completed successfully! 🎉");
            localStorage.removeItem("currentRide");
            fetchRideStatus();
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not complete ride."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!window.confirm("Are you sure you want to cancel?")) return;
        setActionLoading(true);
        setError("");
        try {
            await api.post(`/rides/cancel/${rideId}`);
            setMessage("Ride cancelled.");
            localStorage.removeItem("currentRide");
            fetchRideStatus();
        } catch (err) {
            setError(
                err.response?.data?.message || "Could not cancel ride."
            );
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "ASSIGNED": return "text-yellow-400";
            case "COMPLETED": return "text-green-400";
            case "CANCELLED": return "text-red-400";
            case "REQUESTED": return "text-blue-400";
            default: return "text-gray-400";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "ASSIGNED": return "🚖";
            case "COMPLETED": return "✅";
            case "CANCELLED": return "❌";
            case "REQUESTED": return "⏳";
            default: return "❓";
        }
    };

    return (
        <PageWrapper>
            <div className="min-h-screen bg-gray-950 px-4 py-8">
                <div className="max-w-md mx-auto">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <BackButton to="/home" label="Home" />
                        <h2 className="text-white text-lg font-bold">
                            Ride Status
                        </h2>
                        <motion.button
                            onClick={fetchRideStatus}
                            whileHover={{ rotate: 180 }}
                            transition={{ duration: 0.3 }}
                            className="text-gray-400 hover:text-yellow-400
                                       transition duration-200"
                        >
                            🔄
                        </motion.button>
                    </div>

                    {loading ? (
                        <div className="flex justify-center mt-20">
                            <Spinner />
                        </div>
                    ) : rideRequest ? (
                        <div className="space-y-5">

                            {/* Status Card */}
                            <motion.div
                                className="bg-gray-900 rounded-2xl p-6
                                           border border-gray-800 text-center"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.4 }}
                            >
                                <motion.div
                                    className="text-5xl mb-3"
                                    animate={{
                                        scale: rideRequest.status === "ASSIGNED"
                                            ? [1, 1.1, 1]
                                            : 1
                                    }}
                                    transition={{
                                        repeat: rideRequest.status === "ASSIGNED"
                                            ? Infinity : 0,
                                        duration: 2
                                    }}
                                >
                                    {getStatusIcon(rideRequest.status)}
                                </motion.div>
                                <p className="text-gray-400 text-sm mb-1">
                                    Current Status
                                </p>
                                <p className={`text-2xl font-bold
                                               ${getStatusColor(rideRequest.status)}`}>
                                    {rideRequest.status}
                                </p>
                                <p className="text-gray-500 text-xs mt-2">
                                    Ride #{rideId} • Auto refreshes every 10s
                                </p>
                            </motion.div>

                            {/* Trip Details */}
                            <motion.div
                                className="bg-gray-900 rounded-2xl p-5
                                           border border-gray-800 space-y-3"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <p className="text-gray-400 text-xs uppercase
                                              tracking-wider">
                                    Trip Details
                                </p>
                                
                                {[
                                    { label: "From", value: rideRequest.source },
                                    {
    label: "Pickup Address",
    value: currentRide.fullAddress || currentRide.source,
    highlight: false
},
                                    { label: "To", value: rideRequest.destination },
                                    { label: "Distance", value: `${currentRide.distanceKm} km` },
                                    { label: "Cab Number", value: currentRide.cabNumber || "Assigning..." },
                                    {
                                        label: "Passengers",
                                        value: `${currentRide.totalSeatsUsed} / ${currentRide.maxSeats}`,
                                        highlight: true
                                    },
                                ].map((item, i) => (
                                    <motion.div
                                        key={i}
                                        className="flex justify-between"
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.1 * i }}
                                    >
                                        <span className="text-gray-400 text-sm">
                                            {item.label}
                                        </span>
                                        <span className={`text-sm font-medium
                                            ${item.highlight
                                                ? "text-yellow-400"
                                                : "text-white"}`}>
                                            {item.value}
                                        </span>
                                    </motion.div>
                                ))}
                                <div className="border-t border-gray-700
                                                pt-3 flex justify-between">
                                    <span className="text-white text-sm
                                                     font-bold">
                                        Estimated Fare
                                    </span>
                                    <span className="text-yellow-400 text-xl
                                                     font-bold">
                                        ₹{currentRide.totalFare}
                                    </span>
                                </div>
                            </motion.div>

                            {/* Messages */}
                            {message && (
                                <motion.div
                                    className="bg-green-900/30 border
                                               border-green-500 rounded-lg p-3"
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <p className="text-green-400 text-sm
                                                  text-center">
                                        {message}
                                    </p>
                                </motion.div>
                            )}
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

                            {/* Driver Location Map */}
{rideRequest.status === "ASSIGNED" && (
    <motion.div
        className="bg-gray-900 rounded-2xl p-5
                   border border-gray-800 space-y-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
    >
        <div className="flex items-center justify-between">
            <p className="text-gray-400 text-xs uppercase
                          tracking-wider">
                Driver Location
            </p>
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full
                                bg-green-400 animate-pulse" />
                <span className="text-green-400 text-xs">
                    Live
                </span>
            </div>
        </div>

        {driverLocation ? (
            <>
                {/* Address */}
                <div className="flex items-start gap-2">
                    <span className="text-lg">🚖</span>
                    <p className="text-white text-sm
                                  leading-relaxed">
                        {driverAddress || "Location available"}
                    </p>
                </div>

                {/* Coordinates */}
                <p className="text-gray-600 text-xs font-mono">
                    {driverLocation.lat.toFixed(6)},{" "}
                    {driverLocation.lon.toFixed(6)}
                </p>

                {/* OpenStreetMap Embed */}
                <div className="rounded-xl overflow-hidden
                                h-56 border border-gray-700">
                    <iframe
                        title="driver-map"
                        width="100%"
                        height="100%"
                        src={
                            "https://www.openstreetmap.org/export/embed.html" +
                            "?bbox=" +
                            (driverLocation.lon - 0.008) +
                            "," +
                            (driverLocation.lat - 0.008) +
                            "," +
                            (driverLocation.lon + 0.008) +
                            "," +
                            (driverLocation.lat + 0.008) +
                            "&layer=mapnik" +
                            "&marker=" +
                            driverLocation.lat +
                            "," +
                            driverLocation.lon
                        }
                        style={{ border: "none" }}
                    />
                </div>

                <p className="text-gray-600 text-xs text-center">
                    🔄 Updates every 5 seconds
                </p>
            </>
        ) : (
            <div className="flex items-center gap-3 py-4">
                <div className="w-5 h-5 border-2 border-yellow-400
                                border-t-transparent rounded-full
                                animate-spin flex-shrink-0" />
                <p className="text-gray-400 text-sm">
                    Waiting for driver to go online...
                </p>
            </div>
        )}
    </motion.div>
)}

                            {/* Action Buttons */}
                            {rideRequest.status === "ASSIGNED" && (
                                <motion.div
                                    className="flex gap-3"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.4 }}
                                >
                                    <motion.button
                                        onClick={handleCancel}
                                        disabled={actionLoading}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="flex-1 bg-red-900/40
                                                   hover:bg-red-900/60
                                                   text-red-400 font-bold
                                                   py-3 rounded-xl
                                                   transition duration-200
                                                   disabled:opacity-50
                                                   border border-red-800"
                                    >
                                        {actionLoading ? <Spinner /> : "Cancel Ride"}
                                    </motion.button>
                                    <motion.button
                                        onClick={handleComplete}
                                        disabled={actionLoading}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="flex-1 bg-green-900/40
                                                   hover:bg-green-900/60
                                                   text-green-400 font-bold
                                                   py-3 rounded-xl
                                                   transition duration-200
                                                   disabled:opacity-50
                                                   border border-green-800"
                                    >
                                        {actionLoading ? <Spinner /> : "Complete Ride"}
                                    </motion.button>
                                </motion.div>
                            )}

                            {(rideRequest.status === "COMPLETED" ||
                              rideRequest.status === "CANCELLED") && (
                                <motion.div
                                    className="space-y-3"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <motion.button
                                        onClick={() => navigate("/history")}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="w-full bg-yellow-400
                                                   hover:bg-yellow-500
                                                   text-gray-900 font-bold
                                                   py-3 rounded-xl
                                                   transition duration-200"
                                    >
                                        View Ride History
                                    </motion.button>
                                    <motion.button
                                        onClick={() => navigate("/home")}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="w-full bg-gray-800
                                                   hover:bg-gray-700
                                                   text-white font-bold
                                                   py-3 rounded-xl
                                                   transition duration-200"
                                    >
                                        Back to Home
                                    </motion.button>
                                </motion.div>
                            )}

                        </div>
                    ) : (
                        <div className="bg-red-900/30 border border-red-500
                                        rounded-lg p-4 text-center">
                            <p className="text-red-400">{error}</p>
                        </div>
                    )}

                </div>
            </div>
        </PageWrapper>
    );
};

export default RideStatusPage;