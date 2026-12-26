import { motion } from "framer-motion";
import { Heart, ArrowRight } from "lucide-react";
import RomanticScene from "../components/RomanticScene";
import Button from "../components/Button";

export default function Home({ setPage }) {
  return (
    <main className="relative min-h-screen overflow-hidden
      bg-[radial-gradient(ellipse_at_center,#3b1023_0%,#140810_55%,#080608_100%)]
      flex items-center justify-center text-center px-6">

      <RomanticScene />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.2 }}
        className="relative z-10 max-w-4xl mt-20"
      >
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex justify-center mb-6 text-rose-400"
        >
          <Heart size={40} fill="currentColor" />
        </motion.div>

        <p className="uppercase tracking-[0.35em] text-rose-300
          text-xs md:text-sm mb-6">
          A place for love, laughter & good food
        </p>

        <h1 className="text-6xl md:text-9xl font-bold
          tracking-tight leading-none text-transparent bg-clip-text
          bg-gradient-to-r from-rose-200 via-rose-400 to-amber-200">
          The Love Late
        </h1>

        <p className="mt-8 text-white/70 text-lg md:text-xl">
          Every love story deserves a beautiful table.
        </p>

        <div className="mt-10 flex flex-wrap gap-5 justify-center">
          <Button onClick={() => setPage("booking")}>
            Reserve Your Table
          </Button>

          <motion.button
            onClick={() => setPage("menu")}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            className="flex items-center gap-2 px-8 py-4
            border border-rose-400/40 rounded-full text-white"
          >
            Explore Menu <ArrowRight size={18} />
          </motion.button>
        </div>

        <motion.p
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="mt-12 text-amber-200 text-sm"
        >
          Pre-book your table & enjoy 20% OFF
        </motion.p>
      </motion.div>
    </main>
  );
}