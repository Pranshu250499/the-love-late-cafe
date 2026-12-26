import { motion } from "framer-motion";

export default function Button({ children, onClick }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{
        scale: 1.08,
        boxShadow: "0 0 35px rgba(255,60,110,0.8)",
      }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="px-8 py-4 rounded-full bg-gradient-to-r
      from-rose-700 to-pink-500 text-white font-semibold
      shadow-lg cursor-pointer"
    >
      {children}
    </motion.button>
  );
}