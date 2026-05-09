import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import BackButton from "../components/BackButton";
import PageWrapper from "../components/PageWrapper";

const searchCache = {};

const BookingPage = () => {
    const navigate = useNavigate();

    const passenger = JSON.parse(
        localStorage.getItem("passenger") || "{}"
    );
    const sourceCity = localStorage.getItem("sourceCity") || "";
    const fullAddress = localStorage.getItem("fullAddress") || sourceCity;

    const [destination, setDestination] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState(null);
    const [fareEstimate, setFareEstimate] = useState(null);
    const [estimating, setEstimating] = useState(false);
    const [estimateError, setEstimateError] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const debounceRef = useRef(null);
    const inputRef = useRef(null);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (!sourceCity) navigate("/home");
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            const clickedOutsideDropdown =
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target);
            const clickedOutsideInput =
                inputRef.current &&
                !inputRef.current.contains(e.target);
            if (clickedOutsideDropdown && clickedOutsideInput) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const searchPlaces = useCallback(async (query) => {
        if (!query || query.length < 2) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        if (searchCache[query]) {
            setSuggestions(searchCache[query]);
            setShowSuggestions(searchCache[query].length > 0);
            return;
        }

        setSearchLoading(true);

        try {
            const response = await fetch(
                "https://nominatim.openstreetmap.org/search" +
                "?q=" + encodeURIComponent(query) +
                "&countrycodes=in" +
                "&format=json" +
                "&addressdetails=1" +
                "&limit=6",
                {
                    headers: {
                        "Accept-Language": "en",
                        "User-Agent": "RidePoolApp/1.0",
                    },
                }
            );

            const data = await response.json();
            const results = [];
            const seen = new Set();

            data.forEach((place) => {
                const addr = place.address || {};
                const primary =
                    addr.city ||
                    addr.town ||
                    addr.village ||
                    addr.suburb ||
                    addr.county ||
                    place.display_name.split(",")[0].trim();

                if (!primary || seen.has(primary.toLowerCase())) return;
                seen.add(primary.toLowerCase());

                const secondaryParts = [];
                if (addr.state_district) secondaryParts.push(addr.state_district);
                if (addr.state) secondaryParts.push(addr.state);
                const secondary = secondaryParts.join(", ");

                let type = "Place";
                if (addr.city) type = "City";
                else if (addr.town) type = "Town";
                else if (addr.village) type = "Village";
                else if (addr.suburb) type = "Area";

                results.push({
                    id: place.place_id,
                    primary,
                    secondary,
                    type,
                });
            });

            searchCache[query] = results;
            setSuggestions(results);
            setShowSuggestions(results.length > 0);
        } catch (err) {
            console.error("Search error:", err);
            setSuggestions([]);
        } finally {
            setSearchLoading(false);
        }
    }, []);

    const handleInputChange = (e) => {
        const value = e.target.value;
        setDestination(value);
        setSelectedPlace(null);
        setFareEstimate(null);
        setEstimateError("");
        setError("");

        if (debounceRef.current) clearTimeout(debounceRef.current);

        if (value.length < 2) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        debounceRef.current = setTimeout(() => {
            searchPlaces(value);
        }, 350);
    };

    const handleSelect = (place) => {
        setDestination(place.primary);
        setSelectedPlace(place);
        setSuggestions([]);
        setShowSuggestions(false);
        setFareEstimate(null);
        setEstimateError("");
    };

    const handleClear = () => {
        setDestination("");
        setSelectedPlace(null);
        setSuggestions([]);
        setShowSuggestions(false);
        setFareEstimate(null);
        setEstimateError("");
        setError("");
        if (inputRef.current) inputRef.current.focus();
    };

    const handleGetEstimate = async () => {
        const dest = selectedPlace
            ? selectedPlace.primary
            : destination;
        if (!dest || !dest.trim()) return;

        setEstimating(true);
        setEstimateError("");
        setFareEstimate(null);

        try {
            const res = await api.get("/fare/estimate", {
                params: {
                    origin: sourceCity,
                    destination: dest,
                },
            });
            setFareEstimate(res.data);
        } catch (err) {
            const msg =
                err.response &&
                err.response.data &&
                err.response.data.message
                    ? err.response.data.message
                    : "Could not fetch distance. Check city name.";
            setEstimateError(msg);
        } finally {
            setEstimating(false);
        }
    };

    const handleBook = async (e) => {
        e.preventDefault();
        if (!fareEstimate) {
            setError("Please get fare estimate first.");
            return;
        }

        setLoading(true);
        setError("");

        const finalDest = selectedPlace
            ? selectedPlace.primary
            : destination;

        try {
            const res = await api.post("/rides/request", {
                passengerId: passenger.id,
                source: sourceCity,
                destination: finalDest,
                distanceKm: fareEstimate.distanceKm,
            });

            const ridesRes = await api.get(
                "/ride-requests/passenger/" + passenger.id
            );
            const latestRide = ridesRes.data[0];

            const cabNumber =
                res.data.cab ? res.data.cab.cabNumber : "";
            const maxSeats =
                res.data.cab ? res.data.cab.maxSeats : 0;

            localStorage.setItem(
                "currentRide",
                JSON.stringify({
                    poolId: res.data.id,
                    source: sourceCity,
                    fullAddress: fullAddress,
                    destination: finalDest,
                    distanceKm: fareEstimate.distanceKm,
                    totalFare: fareEstimate.totalFare,
                    cabNumber: cabNumber,
                    totalSeatsUsed: res.data.totalSeatsUsed,
                    maxSeats: maxSeats,
                })
            );

            navigate("/ride/" + latestRide.id);
        } catch (err) {
            const msg =
                err.response &&
                err.response.data &&
                err.response.data.message
                    ? err.response.data.message
                    : "Booking failed. Try again.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const getTypeIcon = (type) => {
        if (type === "City") return "🏙️";
        if (type === "Town") return "🏘️";
        if (type === "Village") return "🏡";
        if (type === "Area") return "📍";
        return "📌";
    };

    // ── Helper to build suggestion row className ──
    const getSuggestionClass = (index) => {
        const base = "w-full px-4 py-3 text-left flex items-center gap-3 transition duration-150";
        const border = index < suggestions.length - 1
            ? " border-b border-gray-700"
            : "";
        return base + border;
    };

    return (
        <PageWrapper>
            <div className="min-h-screen bg-gray-950 px-4 py-8">
                <div className="max-w-md mx-auto">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-8">
                        <BackButton to="/home" label="Home" />
                        <h2 className="text-white text-lg font-bold">
                            Book a Ride
                        </h2>
                        <div className="w-16" />
                    </div>

                    <form onSubmit={handleBook} className="space-y-5">

                        {/* Pickup Location */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 }}
                        >
                            <label className="text-gray-400 text-sm mb-1 block">
                                Pickup Location
                            </label>
                            <div className="w-full bg-gray-800 text-white
                                            rounded-lg px-4 py-3 text-sm
                                            border border-gray-700">
                                <div className="flex items-center gap-2 mb-1">
                                    <span>📍</span>
                                    <span className="text-yellow-400 font-medium">
                                        {sourceCity}
                                    </span>
                                    <span className="text-gray-500 text-xs ml-auto">
                                        Auto detected
                                    </span>
                                </div>
                                {fullAddress !== sourceCity && (
                                    <p className="text-gray-400 text-xs ml-6
                                                  leading-relaxed">
                                        {fullAddress}
                                    </p>
                                )}
                            </div>
                        </motion.div>

                        {/* Destination with Autocomplete */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            <label className="text-gray-400 text-sm mb-1 block">
                                Destination City
                            </label>

                            <div className="flex gap-2 items-start">

                                {/* Input wrapper */}
                                <div className="relative flex-1">
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={destination}
                                        onChange={handleInputChange}
                                        onFocus={() => {
                                            if (suggestions.length > 0) {
                                                setShowSuggestions(true);
                                            }
                                        }}
                                        placeholder="Search city or town..."
                                        required
                                        autoComplete="off"
                                        className="w-full bg-gray-800 text-white
                                                   rounded-lg px-4 py-3 pr-9
                                                   text-sm border border-gray-700
                                                   focus:outline-none
                                                   focus:border-yellow-400
                                                   transition duration-200"
                                    />

                                    {/* Right icon inside input */}
                                    <div className="absolute right-3 top-1/2
                                                    -translate-y-1/2">
                                        {searchLoading && (
                                            <div className="w-4 h-4 border-2
                                                            border-yellow-400
                                                            border-t-transparent
                                                            rounded-full
                                                            animate-spin" />
                                        )}
                                        {!searchLoading && destination.length > 0 && (
                                            <button
                                                type="button"
                                                onClick={handleClear}
                                                className="text-gray-500
                                                           hover:text-white
                                                           transition duration-200
                                                           text-sm leading-none"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>

                                    {/* Suggestions Dropdown */}
                                    <AnimatePresence>
                                        {showSuggestions && suggestions.length > 0 && (
                                            <motion.div
                                                ref={dropdownRef}
                                                className="absolute top-full left-0
                                                           right-0 mt-1 bg-gray-800
                                                           border border-gray-700
                                                           rounded-xl overflow-hidden
                                                           shadow-2xl z-50"
                                                initial={{ opacity: 0, y: -8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -8 }}
                                                transition={{ duration: 0.15 }}
                                            >
                                                {suggestions.map((place, index) => (
                                                    <motion.button
                                                        key={place.id}
                                                        type="button"
                                                        onClick={() => handleSelect(place)}
                                                        className={getSuggestionClass(index)}
                                                        initial={{ opacity: 0, x: -8 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: index * 0.04 }}
                                                        whileHover={{
                                                            backgroundColor: "rgba(250,196,75,0.08)"
                                                        }}
                                                    >
                                                        <span className="text-lg flex-shrink-0">
                                                            {getTypeIcon(place.type)}
                                                        </span>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-white text-sm
                                                                          font-medium truncate">
                                                                {place.primary}
                                                            </p>
                                                            {place.secondary && (
                                                                <p className="text-gray-500
                                                                              text-xs truncate">
                                                                    {place.secondary}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <span className="text-xs text-gray-600
                                                                         bg-gray-700 px-2 py-0.5
                                                                         rounded-full flex-shrink-0">
                                                            {place.type}
                                                        </span>
                                                    </motion.button>
                                                ))}

                                                <div className="px-4 py-2 bg-gray-900
                                                                border-t border-gray-700">
                                                    <p className="text-gray-600 text-xs
                                                                  text-center">
                                                        🗺️ Powered by OpenStreetMap
                                                    </p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                {/* Get Fare Button */}
                                <motion.button
                                    type="button"
                                    onClick={handleGetEstimate}
                                    disabled={estimating || !destination.trim()}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="bg-gray-700 hover:bg-gray-600
                                               text-white px-4 py-3 rounded-lg
                                               text-sm transition duration-200
                                               disabled:opacity-50 whitespace-nowrap"
                                >
                                    {estimating ? <Spinner /> : "Get Fare"}
                                </motion.button>
                            </div>

                            {/* Selected place confirmation */}
                            {selectedPlace && (
                                <motion.p
                                    className="text-green-400 text-xs mt-2
                                               flex items-center gap-1"
                                    initial={{ opacity: 0, y: -4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    <span>✅</span>
                                    <span>
                                        {selectedPlace.primary}
                                        {selectedPlace.secondary
                                            ? ", " + selectedPlace.secondary
                                            : ""}
                                    </span>
                                </motion.p>
                            )}

                            {estimateError && (
                                <motion.p
                                    className="text-red-400 text-xs mt-1"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    {estimateError}
                                </motion.p>
                            )}
                        </motion.div>

                        {/* Fare Estimate Card */}
                        <AnimatePresence>
                            {fareEstimate && (
                                <motion.div
                                    className="bg-yellow-400/10 border
                                               border-yellow-400/30 rounded-xl p-4"
                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.25 }}
                                >
                                    <p className="text-yellow-400 text-xs
                                                  uppercase tracking-wider mb-3">
                                        Fare Estimate
                                    </p>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">
                                                From
                                            </span>
                                            <span className="text-white text-sm">
                                                {fareEstimate.origin}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">
                                                To
                                            </span>
                                            <span className="text-white text-sm">
                                                {fareEstimate.destination}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">
                                                Distance
                                            </span>
                                            <span className="text-white text-sm font-medium">
                                                {fareEstimate.distanceKm} km
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-400 text-sm">
                                                Rate
                                            </span>
                                            <span className="text-white text-sm">
                                                ₹{fareEstimate.farePerKm}/km
                                            </span>
                                        </div>
                                        <div className="border-t border-yellow-400/20
                                                        pt-2 flex justify-between
                                                        items-center">
                                            <span className="text-white text-sm font-bold">
                                                Estimated Fare
                                            </span>
                                            <span className="text-yellow-400 text-xl font-bold">
                                                ₹{fareEstimate.totalFare}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Passenger Details */}
                        <motion.div
                            className="bg-gray-900 rounded-xl p-4 border border-gray-800"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <p className="text-gray-400 text-xs uppercase
                                          tracking-wider mb-3">
                                Passenger Details
                            </p>
                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-400 text-sm">
                                        Name
                                    </span>
                                    <span className="text-white text-sm">
                                        {passenger.name}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400 text-sm">
                                        Luggage
                                    </span>
                                    <span className="text-white text-sm">
                                        {passenger.luggageCount} bags
                                    </span>
                                </div>
                                <div className="flex justify-between items-start gap-4">
                                    <span className="text-gray-400 text-sm flex-shrink-0">
                                        Pickup
                                    </span>
                                    <span className="text-white text-sm text-right leading-relaxed">
                                        {fullAddress}
                                    </span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Error */}
                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    className="bg-red-900/30 border border-red-500
                                               rounded-lg p-3"
                                    initial={{ opacity: 0, y: -8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0 }}
                                >
                                    <p className="text-red-400 text-sm text-center">
                                        {error}
                                    </p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Book Button */}
                        <motion.button
                            type="submit"
                            disabled={loading || !fareEstimate}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            className="w-full bg-yellow-400 hover:bg-yellow-500
                                       text-gray-900 font-bold py-4 rounded-xl
                                       text-base transition duration-200
                                       disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? <Spinner /> : "Confirm Booking 🚖"}
                        </motion.button>

                    </form>
                </div>
            </div>
        </PageWrapper>
    );
};

export default BookingPage;