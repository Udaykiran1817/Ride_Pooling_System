import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import BackButton from "../components/BackButton";
import PageWrapper from "../components/PageWrapper";

const OtpPage = () => {
    const navigate = useNavigate();
    const [otp, setOtp] = useState(["", "", "", ""]);
    const [error, setError] = useState("");
    const [shaking, setShaking] = useState(false);
    const inputs = useRef([]);

    useEffect(() => {
        inputs.current[0]?.focus();
    }, []);

    const handleChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);
        setError("");
        if (value && index < 3) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputs.current[index - 1]?.focus();
        }
    };

    const handleVerify = () => {
        const enteredOtp = otp.join("");
        const savedOtp = localStorage.getItem("otp");

        if (enteredOtp === savedOtp) {
            localStorage.removeItem("otp");
            navigate("/home");
        } else {
            setShaking(true);
            setError("Invalid OTP. Please try again.");
            setOtp(["", "", "", ""]);
            setTimeout(() => setShaking(false), 500);
            inputs.current[0]?.focus();
        }
    };

    const handleResend = () => {
        const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
        localStorage.setItem("otp", newOtp);
        console.log("New OTP is:", newOtp);
        alert(`Your new OTP is: ${newOtp}`);
        setOtp(["", "", "", ""]);
        setError("");
        inputs.current[0]?.focus();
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
                                   border border-gray-800 text-center"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3 }}
                    >
                        <motion.div
                            className="text-5xl mb-4"
                            animate={{ rotate: [0, -10, 10, -10, 0] }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                        >
                            🔐
                        </motion.div>
                        <h2 className="text-xl font-bold text-white mb-1">
                            Enter OTP
                        </h2>
                        <p className="text-gray-400 text-sm mb-8">
                            Check browser console or alert for mock OTP
                        </p>

                        {/* OTP Boxes */}
                        <motion.div
                            className="flex justify-center gap-4 mb-6"
                            animate={shaking ? {
                                x: [0, -10, 10, -10, 10, 0]
                            } : {}}
                            transition={{ duration: 0.4 }}
                        >
                            {otp.map((digit, index) => (
                                <motion.input
                                    key={index}
                                    ref={(el) => (inputs.current[index] = el)}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) =>
                                        handleChange(index, e.target.value)
                                    }
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    whileFocus={{ scale: 1.1 }}
                                    className="w-14 h-14 text-center text-2xl
                                               font-bold bg-gray-800
                                               text-yellow-400 border-2
                                               border-gray-700 rounded-xl
                                               focus:outline-none
                                               focus:border-yellow-400
                                               transition duration-200"
                                />
                            ))}
                        </motion.div>

                        {error && (
                            <motion.p
                                className="text-red-400 text-sm mb-4"
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                {error}
                            </motion.p>
                        )}

                        <motion.button
                            onClick={handleVerify}
                            disabled={otp.join("").length < 4}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            className="w-full bg-yellow-400 hover:bg-yellow-500
                                       text-gray-900 font-bold py-3 rounded-xl
                                       transition duration-200
                                       disabled:opacity-50"
                        >
                            Verify OTP
                        </motion.button>

                        <button
                            onClick={handleResend}
                            className="w-full mt-3 text-gray-400
                                       hover:text-yellow-400 text-sm
                                       transition duration-200"
                        >
                            Resend OTP
                        </button>

                    </motion.div>
                </div>
            </div>
        </PageWrapper>
    );
};

export default OtpPage;