import { motion } from "framer-motion";
import { Heart } from "lucide-react";

export default function Navbar({ setPage, page }) {
  const links = [
    ["Home", "home"],
    ["About", "about"],
    ["Menu", "menu"],
    ["Book a Table", "booking"],
    ["Offers", "offers"],
    ["Contact", "contact"],
  ];

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="absolute top-0 w-full z-20 flex items-center
      justify-between px-6 md:px-16 py-6"
    >
      <button
        onClick={() => setPage("home")}
        className="flex items-center gap-2 text-rose-300"
      >
        <Heart fill="currentColor" />
        <span className="text-2xl font-bold">
          The Love Late
        </span>
      </button>

      <div className="flex gap-5 flex-wrap justify-end">
        {links.map(([label, id]) => (
          <motion.button
            key={id}
            onClick={() => setPage(id)}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.9 }}
            className={`cursor-pointer text-sm md:text-base
              ${page === id
                ? "text-rose-400"
                : "text-white/70 hover:text-white"}`}
          >
            {label}
          </motion.button>
        ))}
      </div>
    </motion.nav>
  );
}