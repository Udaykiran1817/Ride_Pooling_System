import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import BackButton from "../components/BackButton";
import PageWrapper from "../components/PageWrapper";

const RideHistoryPage = () => {
    const navigate = useNavigate();
    const passenger = JSON.parse(localStorage.getItem("passenger") || "{}");

    const [rides, setRides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("ALL");

    useEffect(() => {
        fetchRideHistory();
    }, []);

    const fetchRideHistory = async () => {
        try {
            const res = await api.get(
                `/ride-requests/passenger/${passenger.id}`
            );
            setRides(res.data);
        } catch (err) {
            if (err.response?.status === 404) {
                setRides([]);
            } else {
                setError("Could not fetch ride history.");
            }
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "ASSIGNED":
                return "text-yellow-400 bg-yellow-400/10 border-yellow-400/30";
            case "COMPLETED":
                return "text-green-400 bg-green-400/10 border-green-400/30";
            case "CANCELLED":
                return "text-red-400 bg-red-400/10 border-red-400/30";
            case "REQUESTED":
                return "text-blue-400 bg-blue-400/10 border-blue-400/30";
            default:
                return "text-gray-400 bg-gray-400/10 border-gray-400/30";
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

    const filteredRides = filter === "ALL"
        ? rides
        : rides.filter((r) => r.status === filter);

    return (
        <PageWrapper>
            <div className="min-h-screen bg-gray-950 px-4 py-8">
                <div className="max-w-md mx-auto">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <BackButton to="/home" label="Home" />
                        <h2 className="text-white text-lg font-bold">
                            Ride History
                        </h2>
                        <div className="w-16" />
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                        {["ALL", "ASSIGNED", "COMPLETED", "CANCELLED"].map(
                            (f) => (
                                <motion.button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className={`px-4 py-2 rounded-full text-xs
                                                font-medium whitespace-nowrap
                                                transition duration-200 border
                                                ${filter === f
                                                    ? "bg-yellow-400 text-gray-900 border-yellow-400"
                                                    : "bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-500"
                                                }`}
                                >
                                    {f}
                                </motion.button>
                            )
                        )}
                    </div>

                    {loading ? (
                        <div className="flex justify-center mt-20">
                            <Spinner />
                        </div>
                    ) : error ? (
                        <div className="bg-red-900/30 border border-red-500
                                        rounded-lg p-4 text-center">
                            <p className="text-red-400">{error}</p>
                        </div>
                    ) : filteredRides.length === 0 ? (
                        <motion.div
                            className="text-center mt-20"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div className="text-5xl mb-4">🚖</div>
                            <p className="text-gray-400 text-lg font-medium">
                                No rides found
                            </p>
                            <p className="text-gray-600 text-sm mt-1">
                                {filter === "ALL"
                                    ? "Book your first ride!"
                                    : `No ${filter.toLowerCase()} rides`}
                            </p>
                            <motion.button
                                onClick={() => navigate("/book")}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className="mt-6 bg-yellow-400 hover:bg-yellow-500
                                           text-gray-900 font-bold px-6 py-3
                                           rounded-xl transition duration-200"
                            >
                                Book a Ride
                            </motion.button>
                        </motion.div>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-gray-500 text-xs">
                                {filteredRides.length} ride
                                {filteredRides.length !== 1 ? "s" : ""} found
                            </p>
                            {filteredRides.map((ride, index) => (
                                <motion.div
                                    key={ride.id}
                                    onClick={() => {
                                        if (ride.status === "ASSIGNED") {
                                            localStorage.setItem(
                                                "currentRide",
                                                JSON.stringify({
                                                    poolId: ride.id,
                                                    source: ride.source,
                                                    destination: ride.destination,
                                                    distanceKm: ride.distanceKm,
                                                })
                                            );
                                            navigate(`/ride/${ride.id}`);
                                        }
                                    }}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={
                                        ride.status === "ASSIGNED"
                                            ? { scale: 1.02, x: 4 }
                                            : {}
                                    }
                                    className={`bg-gray-900 rounded-2xl p-5
                                                border border-gray-800
                                                transition duration-200
                                                ${ride.status === "ASSIGNED"
                                                    ? "cursor-pointer hover:border-yellow-400/50"
                                                    : ""
                                                }`}
                                >
                                    <div className="flex items-start
                                                    justify-between mb-3">
                                        <div>
                                            <div className="flex items-center
                                                            gap-2 mb-1">
                                                <span className="text-lg">
                                                    {getStatusIcon(ride.status)}
                                                </span>
                                                <span className="text-white
                                                                 font-medium
                                                                 text-sm">
                                                    {ride.source} → {ride.destination}
                                                </span>
                                            </div>
                                            <p className="text-gray-500 text-xs">
                                                Ride #{ride.id}
                                            </p>
                                        </div>
                                        <span className={`text-xs font-medium
                                                          px-3 py-1 rounded-full
                                                          border
                                                          ${getStatusColor(ride.status)}`}>
                                            {ride.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between
                                                    items-center">
                                        <span className="text-gray-500 text-xs">
                                            {ride.distanceKm
                                                ? `${ride.distanceKm} km`
                                                : "Distance N/A"}
                                        </span>
                                        {ride.status === "ASSIGNED" && (
                                            <span className="text-yellow-400
                                                             text-xs font-medium">
                                                Tap to track →
                                            </span>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}

                </div>
            </div>
        </PageWrapper>
    );
};

export default RideHistoryPage;