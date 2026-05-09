import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const BackButton = ({ to, label = "Back" }) => {
    const navigate = useNavigate();

    return (
        <motion.button
            onClick={() => to ? navigate(to) : navigate(-1)}
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 text-gray-400
                       hover:text-yellow-400 transition duration-200
                       group"
        >
            <motion.span
                className="w-8 h-8 rounded-full bg-gray-800
                           group-hover:bg-gray-700 flex items-center
                           justify-center transition duration-200
                           border border-gray-700
                           group-hover:border-yellow-400/50"
            >
                ←
            </motion.span>
            <span className="text-sm font-medium">{label}</span>
        </motion.button>
    );
};

export default BackButton;