import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import BackButton from "../components/BackButton";
import PageWrapper from "../components/PageWrapper";

const tabs = ["Overview", "Cabs", "Passengers", "Rides", "Pools"];

const AdminDashboard = () => {
    const navigate = useNavigate();

    const [activeTab, setActiveTab] = useState("Overview");
    const [data, setData] = useState({
        cabs: [],
        passengers: [],
        rides: [],
        pools: [],
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // New cab form
    const [newCab, setNewCab] = useState({
        cabNumber: "",
        maxSeats: "",
        maxLuggage: "",
    });
    const [cabLoading, setCabLoading] = useState(false);
    const [cabMessage, setCabMessage] = useState("");

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        try {
            const [cabs, passengers, rides, pools] = await Promise.all([
                api.get("/cabs"),
                api.get("/passengers"),
                api.get("/ride-requests"),
                api.get("/pools"),
            ]);
            setData({
                cabs: cabs.data,
                passengers: passengers.data,
                rides: rides.data,
                pools: pools.data,
            });
        } catch (err) {
            setError("Could not fetch data. Is the backend running?");
        } finally {
            setLoading(false);
        }
    };

    const handleAddCab = async (e) => {
        e.preventDefault();
        setCabLoading(true);
        setCabMessage("");
        try {
            await api.post("/cabs", {
                cabNumber: newCab.cabNumber,
                maxSeats: parseInt(newCab.maxSeats),
                maxLuggage: parseInt(newCab.maxLuggage),
            });
            setCabMessage("✅ Cab added successfully!");
            setNewCab({ cabNumber: "", maxSeats: "", maxLuggage: "" });
            fetchAllData();
        } catch (err) {
            setCabMessage(
                err.response?.data?.message || "❌ Failed to add cab."
            );
        } finally {
            setCabLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const colors = {
            AVAILABLE: "text-green-400 bg-green-400/10 border-green-400/30",
            IN_POOL: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
            ASSIGNED: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30",
            COMPLETED: "text-blue-400 bg-blue-400/10 border-blue-400/30",
            CANCELLED: "text-red-400 bg-red-400/10 border-red-400/30",
            REQUESTED: "text-purple-400 bg-purple-400/10 border-purple-400/30",
        };
        return (
            colors[status] ||
            "text-gray-400 bg-gray-400/10 border-gray-400/30"
        );
    };

    const stats = [
        {
            label: "Total Cabs",
            value: data.cabs.length,
            icon: "🚖",
            sub: `${data.cabs.filter((c) => c.status === "AVAILABLE").length} available`,
            color: "border-yellow-400/20",
        },
        {
            label: "Passengers",
            value: data.passengers.length,
            icon: "👥",
            sub: "registered",
            color: "border-blue-400/20",
        },
        {
            label: "Total Rides",
            value: data.rides.length,
            icon: "🗺️",
            sub: `${data.rides.filter((r) => r.status === "ASSIGNED").length} active`,
            color: "border-green-400/20",
        },
        {
            label: "Active Pools",
            value: data.pools.filter((p) => p.active).length,
            icon: "🔄",
            sub: `${data.pools.length} total`,
            color: "border-purple-400/20",
        },
    ];

    return (
        <PageWrapper>
            <div className="min-h-screen bg-gray-950 px-4 py-8">
                <div className="max-w-4xl mx-auto">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <BackButton to="/home" label="Home" />
                            <div>
                                <h1 className="text-yellow-400 text-xl
                                               font-bold">
                                    ⚙️ Admin Dashboard
                                </h1>
                                <p className="text-gray-500 text-sm">
                                    RidePool management console
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <motion.button
                                onClick={fetchAllData}
                                whileHover={{ rotate: 180 }}
                                transition={{ duration: 0.3 }}
                                className="text-gray-400 hover:text-yellow-400
                                           transition duration-200 text-xl"
                            >
                                🔄
                            </motion.button>
                            <button
                                onClick={() => {
                                    localStorage.removeItem("isAdmin");
                                    navigate("/home");
                                }}
                                className="text-gray-500 hover:text-red-400
                                           text-sm transition duration-200"
                            >
                                Exit Admin
                            </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                        {tabs.map((tab) => (
                            <motion.button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                className={`px-5 py-2 rounded-full text-sm
                                            font-medium whitespace-nowrap
                                            transition duration-200 border
                                            ${activeTab === tab
                                                ? "bg-yellow-400 text-gray-900 border-yellow-400"
                                                : "bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-500"
                                            }`}
                            >
                                {tab}
                            </motion.button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="flex justify-center mt-20">
                            <Spinner />
                        </div>
                    ) : error ? (
                        <motion.div
                            className="bg-red-900/30 border border-red-500
                                        rounded-lg p-4 text-center"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <p className="text-red-400">{error}</p>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                        >

                            {/* ============ OVERVIEW TAB ============ */}
                            {activeTab === "Overview" && (
                                <div className="space-y-6">

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 gap-4">
                                        {stats.map((stat, index) => (
                                            <motion.div
                                                key={stat.label}
                                                className={`bg-gray-900
                                                            rounded-2xl p-5
                                                            border
                                                            ${stat.color}`}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{
                                                    delay: index * 0.1
                                                }}
                                                whileHover={{ scale: 1.02 }}
                                            >
                                                <div className="text-3xl mb-2">
                                                    {stat.icon}
                                                </div>
                                                <p className="text-3xl
                                                              font-bold
                                                              text-white">
                                                    {stat.value}
                                                </p>
                                                <p className="text-gray-400
                                                              text-sm
                                                              font-medium">
                                                    {stat.label}
                                                </p>
                                                <p className="text-gray-600
                                                              text-xs">
                                                    {stat.sub}
                                                </p>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Recent Rides */}
                                    <div className="bg-gray-900 rounded-2xl
                                                    p-5 border border-gray-800">
                                        <p className="text-gray-400 text-xs
                                                      uppercase tracking-wider
                                                      mb-4">
                                            Recent Rides
                                        </p>
                                        <div className="space-y-3">
                                            {data.rides
                                                .slice(0, 5)
                                                .map((ride, index) => (
                                                <motion.div
                                                    key={ride.id}
                                                    className="flex items-center
                                                               justify-between
                                                               pb-3
                                                               border-b
                                                               border-gray-800
                                                               last:border-0
                                                               last:pb-0"
                                                    initial={{
                                                        opacity: 0,
                                                        x: -10
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        x: 0
                                                    }}
                                                    transition={{
                                                        delay: index * 0.05
                                                    }}
                                                >
                                                    <div>
                                                        <p className="text-white
                                                                      text-sm">
                                                            {ride.source} → {ride.destination}
                                                        </p>
                                                        <p className="text-gray-500
                                                                      text-xs">
                                                            Ride #{ride.id}
                                                        </p>
                                                    </div>
                                                    <span className={`text-xs
                                                                      font-medium
                                                                      px-3 py-1
                                                                      rounded-full
                                                                      border
                                                                      ${getStatusBadge(ride.status)}`}>
                                                        {ride.status}
                                                    </span>
                                                </motion.div>
                                            ))}
                                            {data.rides.length === 0 && (
                                                <p className="text-gray-600
                                                              text-sm
                                                              text-center py-4">
                                                    No rides yet
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Cab Status Summary */}
                                    <div className="bg-gray-900 rounded-2xl
                                                    p-5 border border-gray-800">
                                        <p className="text-gray-400 text-xs
                                                      uppercase tracking-wider
                                                      mb-4">
                                            Cab Status Summary
                                        </p>
                                        <div className="space-y-2">
                                            {[
                                                {
                                                    label: "Available",
                                                    count: data.cabs.filter(
                                                        (c) => c.status === "AVAILABLE"
                                                    ).length,
                                                    color: "text-green-400",
                                                },
                                                {
                                                    label: "In Pool",
                                                    count: data.cabs.filter(
                                                        (c) => c.status === "IN_POOL"
                                                    ).length,
                                                    color: "text-yellow-400",
                                                },
                                            ].map((item) => (
                                                <div
                                                    key={item.label}
                                                    className="flex justify-between
                                                               items-center"
                                                >
                                                    <span className="text-gray-400
                                                                     text-sm">
                                                        {item.label}
                                                    </span>
                                                    <span className={`font-bold
                                                                      text-sm
                                                                      ${item.color}`}>
                                                        {item.count}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                </div>
                            )}

                            {/* ============ CABS TAB ============ */}
                            {activeTab === "Cabs" && (
                                <div className="space-y-5">

                                    {/* Add Cab Form */}
                                    <motion.div
                                        className="bg-gray-900 rounded-2xl p-5
                                                    border border-gray-800"
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                    >
                                        <p className="text-gray-400 text-xs
                                                      uppercase tracking-wider
                                                      mb-4">
                                            Add New Cab
                                        </p>
                                        <form
                                            onSubmit={handleAddCab}
                                            className="space-y-3"
                                        >
                                            <input
                                                type="text"
                                                placeholder="Cab Number (e.g. TS09AB1234)"
                                                value={newCab.cabNumber}
                                                onChange={(e) =>
                                                    setNewCab({
                                                        ...newCab,
                                                        cabNumber: e.target.value,
                                                    })
                                                }
                                                required
                                                className="w-full bg-gray-800
                                                           text-white rounded-lg
                                                           px-4 py-3 text-sm
                                                           border border-gray-700
                                                           focus:outline-none
                                                           focus:border-yellow-400"
                                            />
                                            <div className="flex gap-3">
                                                <input
                                                    type="number"
                                                    placeholder="Max Seats"
                                                    value={newCab.maxSeats}
                                                    onChange={(e) =>
                                                        setNewCab({
                                                            ...newCab,
                                                            maxSeats: e.target.value,
                                                        })
                                                    }
                                                    min={1}
                                                    required
                                                    className="flex-1 bg-gray-800
                                                               text-white
                                                               rounded-lg px-4
                                                               py-3 text-sm
                                                               border
                                                               border-gray-700
                                                               focus:outline-none
                                                               focus:border-yellow-400"
                                                />
                                                <input
                                                    type="number"
                                                    placeholder="Max Luggage"
                                                    value={newCab.maxLuggage}
                                                    onChange={(e) =>
                                                        setNewCab({
                                                            ...newCab,
                                                            maxLuggage: e.target.value,
                                                        })
                                                    }
                                                    min={0}
                                                    required
                                                    className="flex-1 bg-gray-800
                                                               text-white
                                                               rounded-lg px-4
                                                               py-3 text-sm
                                                               border
                                                               border-gray-700
                                                               focus:outline-none
                                                               focus:border-yellow-400"
                                                />
                                            </div>
                                            {cabMessage && (
                                                <motion.p
                                                    className={`text-sm
                                                                text-center
                                                                ${cabMessage.includes("✅")
                                                                    ? "text-green-400"
                                                                    : "text-red-400"
                                                                }`}
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                >
                                                    {cabMessage}
                                                </motion.p>
                                            )}
                                            <motion.button
                                                type="submit"
                                                disabled={cabLoading}
                                                whileHover={{ scale: 1.02 }}
                                                whileTap={{ scale: 0.97 }}
                                                className="w-full bg-yellow-400
                                                           hover:bg-yellow-500
                                                           text-gray-900
                                                           font-bold py-3
                                                           rounded-lg
                                                           transition
                                                           duration-200"
                                            >
                                                {cabLoading
                                                    ? <Spinner />
                                                    : "Add Cab"}
                                            </motion.button>
                                        </form>
                                    </motion.div>

                                    {/* Cabs List */}
                                    <div className="space-y-3">
                                        {data.cabs.map((cab, index) => (
                                            <motion.div
                                                key={cab.id}
                                                className="bg-gray-900
                                                           rounded-xl p-4
                                                           border
                                                           border-gray-800
                                                           flex items-center
                                                           justify-between"
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{
                                                    delay: index * 0.05
                                                }}
                                                whileHover={{ scale: 1.01 }}
                                            >
                                                <div>
                                                    <p className="text-white
                                                                  font-medium
                                                                  text-sm">
                                                        🚖 {cab.cabNumber}
                                                    </p>
                                                    <p className="text-gray-500
                                                                  text-xs mt-1">
                                                        {cab.maxSeats} seats •{" "}
                                                        {cab.maxLuggage} luggage
                                                    </p>
                                                </div>
                                                <span className={`text-xs
                                                                  font-medium
                                                                  px-3 py-1
                                                                  rounded-full
                                                                  border
                                                                  ${getStatusBadge(cab.status)}`}>
                                                    {cab.status}
                                                </span>
                                            </motion.div>
                                        ))}
                                        {data.cabs.length === 0 && (
                                            <p className="text-gray-600
                                                          text-sm text-center
                                                          py-8">
                                                No cabs added yet
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* ============ PASSENGERS TAB ============ */}
                            {activeTab === "Passengers" && (
                                <div className="space-y-3">
                                    {data.passengers.map((p, index) => (
                                        <motion.div
                                            key={p.id}
                                            className="bg-gray-900 rounded-xl
                                                       p-4 border border-gray-800"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            whileHover={{ scale: 1.01 }}
                                        >
                                            <div className="flex items-center
                                                            justify-between mb-2">
                                                <div className="flex items-center
                                                                gap-3">
                                                    <div className="w-9 h-9
                                                                    rounded-full
                                                                    bg-yellow-400
                                                                    flex
                                                                    items-center
                                                                    justify-center
                                                                    text-gray-900
                                                                    font-bold
                                                                    text-sm">
                                                        {p.name
                                                            ?.charAt(0)
                                                            .toUpperCase()}
                                                    </div>
                                                    <p className="text-white
                                                                  font-medium
                                                                  text-sm">
                                                        {p.name}
                                                    </p>
                                                </div>
                                                <span className="text-gray-500
                                                                 text-xs">
                                                    #{p.id}
                                                </span>
                                            </div>
                                            <div className="ml-12 space-y-1">
                                                <p className="text-gray-500
                                                              text-xs">
                                                    📞 {p.contactNumber}
                                                </p>
                                                <p className="text-gray-500
                                                              text-xs">
                                                    ✉️ {p.email}
                                                </p>
                                                <p className="text-gray-500
                                                              text-xs">
                                                    🧳 {p.luggageCount} bags
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                    {data.passengers.length === 0 && (
                                        <p className="text-gray-600 text-sm
                                                      text-center py-8">
                                            No passengers yet
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* ============ RIDES TAB ============ */}
                            {activeTab === "Rides" && (
                                <div className="space-y-3">
                                    {data.rides.map((ride, index) => (
                                        <motion.div
                                            key={ride.id}
                                            className="bg-gray-900 rounded-xl
                                                       p-4 border border-gray-800"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            whileHover={{ scale: 1.01 }}
                                        >
                                            <div className="flex items-center
                                                            justify-between mb-2">
                                                <p className="text-white
                                                              font-medium
                                                              text-sm">
                                                    {ride.source} → {ride.destination}
                                                </p>
                                                <span className={`text-xs
                                                                  font-medium
                                                                  px-3 py-1
                                                                  rounded-full
                                                                  border
                                                                  ${getStatusBadge(ride.status)}`}>
                                                    {ride.status}
                                                </span>
                                            </div>
                                            <p className="text-gray-500 text-xs">
                                                Ride #{ride.id} •{" "}
                                                {ride.distanceKm
                                                    ? `${ride.distanceKm} km`
                                                    : "Distance N/A"}
                                            </p>
                                        </motion.div>
                                    ))}
                                    {data.rides.length === 0 && (
                                        <p className="text-gray-600 text-sm
                                                      text-center py-8">
                                            No rides yet
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* ============ POOLS TAB ============ */}
                            {activeTab === "Pools" && (
                                <div className="space-y-3">
                                    {data.pools.map((pool, index) => (
                                        <motion.div
                                            key={pool.id}
                                            className="bg-gray-900 rounded-xl
                                                       p-4 border border-gray-800"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            whileHover={{ scale: 1.01 }}
                                        >
                                            <div className="flex items-center
                                                            justify-between mb-2">
                                                <p className="text-white
                                                              font-medium
                                                              text-sm">
                                                    {pool.source} → {pool.destination}
                                                </p>
                                                <span className={`text-xs
                                                                  font-medium
                                                                  px-3 py-1
                                                                  rounded-full
                                                                  border
                                                                  ${pool.active
                                                                    ? "text-green-400 bg-green-400/10 border-green-400/30"
                                                                    : "text-gray-400 bg-gray-400/10 border-gray-400/30"
                                                                  }`}>
                                                    {pool.active
                                                        ? "ACTIVE"
                                                        : "INACTIVE"}
                                                </span>
                                            </div>
                                            <p className="text-gray-500 text-xs">
                                                Pool #{pool.id} • Cab:{" "}
                                                {pool.cab?.cabNumber}
                                            </p>
                                            <p className="text-gray-500 text-xs">
                                                {pool.totalSeatsUsed}/
                                                {pool.cab?.maxSeats} seats •{" "}
                                                {pool.distanceKm} km
                                            </p>
                                        </motion.div>
                                    ))}
                                    {data.pools.length === 0 && (
                                        <p className="text-gray-600 text-sm
                                                      text-center py-8">
                                            No pools yet
                                        </p>
                                    )}
                                </div>
                            )}

                        </motion.div>
                    )}

                </div>
            </div>
        </PageWrapper>
    );
};

export default AdminDashboard;