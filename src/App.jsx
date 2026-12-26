import Admin from "./components/Admin";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Menu as MenuIcon,
  X,
  ArrowRight,
  Coffee,
  Calendar,
  Users,
  Gift,
} from "lucide-react";

import RomanticScene from "./components/RomanticScene";
import Booking from "./components/Booking";

const navigation = [
  ["Home", "home"],
  ["About", "about"],
  ["Menu", "menu"],
  ["Book a Table", "booking"],
  ["Offers", "offers"],
  ["Contact", "contact"],
];

const menuItems = [
  { category: "Coffee", name: "Espresso", price: 99 },
  { category: "Coffee", name: "Cappuccino", price: 149 },
  { category: "Coffee", name: "Cafe Latte", price: 159 },
  { category: "Coffee", name: "Cold Coffee", price: 179 },

  { category: "Starters", name: "French Fries", price: 149 },
  { category: "Starters", name: "Garlic Bread", price: 159 },
  { category: "Starters", name: "Paneer Tikka", price: 249 },
  { category: "Starters", name: "Cheese Nachos", price: 219 },

  { category: "Main Course", name: "Margherita Pizza", price: 299 },
  { category: "Main Course", name: "White Sauce Pasta", price: 249 },
  { category: "Main Course", name: "Paneer Burger", price: 179 },
  { category: "Main Course", name: "Veg Club Sandwich", price: 199 },

  { category: "Desserts", name: "Chocolate Lava Cake", price: 199 },
  { category: "Desserts", name: "Brownie with Ice Cream", price: 249 },
  { category: "Desserts", name: "Cheesecake", price: 279 },
  { category: "Desserts", name: "Couple's Dessert Platter", price: 499 },

  { category: "Beverages", name: "Oreo Shake", price: 199 },
  { category: "Beverages", name: "Strawberry Shake", price: 199 },
  { category: "Beverages", name: "Mint Mojito", price: 179 },
  { category: "Beverages", name: "Hot Chocolate", price: 179 },
];

const tables = [
  ...Array.from({ length: 15 }, (_, i) => ({
    id: `C${i + 1}`,
    seats: 2,
    price: 500,
  })),

  ...Array.from({ length: 3 }, (_, i) => ({
    id: `G${i + 1}`,
    seats: 4,
    price: 1000,
  })),

  ...Array.from({ length: 3 }, (_, i) => ({
    id: `L${i + 1}`,
    seats: 6,
    price: 1500,
  })),
];

const pageAnimation = {
  initial: { opacity: 0, y: 20, filter: "blur(5px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -20, filter: "blur(5px)" },
  transition: { duration: 0.4 },
};

function Button({ children, onClick, secondary = false }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.94 }}
      className={
        secondary
          ? "secondary-button"
          : "primary-button"
      }
    >
      {children}
    </motion.button>
  );
}

function Navbar({ page, setPage }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  function navigate(id) {
    setPage(id);
    setMobileOpen(false);
  }

  return (
    <nav className="navbar">
      <button className="logo" onClick={() => navigate("home")}>
        <Heart size={25} fill="currentColor" />
        The Love Late
      </button>

      <div className="desktop-links">
        <a href="/admin" style={{color:"inherit",marginRight:12}}>Admin</a>
        {navigation.map(([label, id]) => (
          <button
            key={id}
            onClick={() => navigate(id)}
            className={page === id ? "active-link" : ""}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        className="mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X /> : <MenuIcon />}
      </button>

      {mobileOpen && (
        <div className="mobile-links">
          {navigation.map(([label, id]) => (
            <button
              key={id}
              onClick={() => navigate(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}

function Home({ setPage }) {
  return (
    <section className="home">
      <RomanticScene />

      <div className="hero-content">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="hero-heart"
        >
          <Heart size={45} fill="currentColor" />
        </motion.div>

        <p className="eyebrow">
          A PLACE FOR LOVE, LAUGHTER & GOOD FOOD
        </p>

        <h1>The Love Late</h1>

        <p className="hero-description">
          Every love story deserves a beautiful table.
        </p>

        <div className="hero-buttons">
          <Button onClick={() => setPage("booking")}>
            Reserve Your Table
          </Button>

          <Button
            secondary
            onClick={() => setPage("menu")}
          >
            Explore Menu <ArrowRight size={18} />
          </Button>
        </div>

        <p className="discount-text">
          Pre-book your table & enjoy 20% OFF
        </p>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="page-container centered-page">
      <Heart size={50} className="accent-icon" />

      <p className="eyebrow">OUR STORY</p>

      <h1>Made for Love.</h1>

      <p>
        The Love Late is a place where beautiful moments,
        delicious food and meaningful conversations come
        together.
      </p>

      <p>
        Whether it's your first date, an anniversary, a
        birthday or an evening with friends, we want every
        visit to become a beautiful memory.
      </p>
    </section>
  );
}

function MenuPage() {
  const categories = [
    "All",
    "Coffee",
    "Starters",
    "Main Course",
    "Desserts",
    "Beverages",
  ];

  const [category, setCategory] = useState("All");

  const filteredItems =
    category === "All"
      ? menuItems
      : menuItems.filter((item) => item.category === category);

  return (
    <section className="page-container">
      <p className="eyebrow">GOOD FOOD, GOOD MOOD</p>

      <h1>Our Menu</h1>

      <p>Handcrafted with love, served with happiness.</p>

      <div className="category-buttons">
        {categories.map((item) => (
          <button
            key={item}
            onClick={() => setCategory(item)}
            className={category === item ? "category-active" : ""}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="menu-grid">
        {filteredItems.map((item) => (
          <motion.div
            key={item.name}
            whileHover={{ y: -5 }}
            className="glass-card menu-card"
          >
            <Coffee className="accent-icon" size={30} />

            <span>{item.category}</span>

            <h3>{item.name}</h3>

            <strong>₹{item.price}</strong>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Offers() {
  return (
    <section className="page-container">
      <p className="eyebrow">MORE LOVE, MORE SAVINGS</p>

      <h1>Special Offers</h1>

      <div className="offers-grid">
        <motion.div
          whileHover={{ scale: 1.04 }}
          className="glass-card offer-card"
        >
          <Calendar size={40} className="accent-icon" />

          <h2>20% OFF</h2>

          <h3>Advance Booking</h3>

          <p>Reserve your favourite table in advance.</p>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.04 }}
          className="glass-card offer-card"
        >
          <Gift size={40} className="accent-icon" />

          <h2>30% OFF</h2>

          <h3>Birthday Celebration</h3>

          <p>Make your birthday extra special.</p>
        </motion.div>
      </div>

      <p className="verification-note">
        Offers are not combined. Birthday offers require
        verification.
      </p>
    </section>
  );
}

function Contact() {
  return (
    <section className="page-container centered-page">
      <Heart size={50} className="accent-icon" />

      <p className="eyebrow">LET'S CONNECT</p>

      <h1>Get in Touch</h1>

      <p>We would love to hear from you.</p>

      <div className="glass-card contact-card">
        <h3>The Love Late Café</h3>

        <p>Address: Coming Soon</p>

        <p>Phone: Coming Soon</p>

        <p>Email: Coming Soon</p>
      </div>
    </section>
  );
}

export default function App() {
  if (window.location.pathname === "/admin") return <Admin />;
  const [page, setPage] = useState("home");

  function renderPage() {
    switch (page) {
      case "home":
        return <Home setPage={setPage} />;

      case "about":
        return <About />;

      case "menu":
        return <MenuPage />;

      case "booking":
        return <Booking />;

      case "offers":
        return <Offers />;

      case "contact":
        return <Contact />;

      default:
        return <Home setPage={setPage} />;
    }
  }

  return (
    <div className="app">
      <Navbar page={page} setPage={setPage} />

      <AnimatePresence mode="wait">
        <motion.main key={page} {...pageAnimation}>
          {renderPage()}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}