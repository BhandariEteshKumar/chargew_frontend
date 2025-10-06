// ============================================
// File: src/App.js
// Complete ChargeW React Application
// ============================================

import React, { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Battery,
  Clock,
  Search,
  Plus,
  Star,
  Menu,
  X,
  Navigation,
  ToggleLeft,
  ToggleRight,
  Zap,
  Leaf,
  Calendar,
  ChevronDown,
} from "lucide-react";

// Define initial data
const initialChargers = [];
const initialMyChargers = [];
const initialBookings = [];

// Add animation keyframes
const animateCSS = `
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out;
}
`;

// Add the animation styles to the document
if (document.querySelector("#chargeW-styles") === null) {
  const style = document.createElement("style");
  style.id = "chargeW-styles";
  style.textContent = animateCSS;
  document.head.appendChild(style);
}

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
          <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-4">
              Oops! Something went wrong
            </h2>
            <p className="text-gray-600 mb-4">
              We apologize for the inconvenience. Please try refreshing the
              page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [activeTab, setActiveTab] = useState("find");
  const [chargers, setChargers] = useState(initialChargers);
  const [myChargers, setMyChargers] = useState(initialMyChargers);
  const [bookings, setBookings] = useState(initialBookings);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedCharger, setSelectedCharger] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [isSignup, setIsSignup] = useState(false);
  const [bookingDetails, setBookingDetails] = useState({
    date: new Date().toISOString().split("T")[0],
    startTime: "09:00",
    endTime: "11:00",
  });
  const [newCharger, setNewCharger] = useState({
    name: "",
    type: "",
    power: "",
    price: "",
    lat: null,
    lng: null,
  });
  const [userLocation, setUserLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [mapCenter, setMapCenter] = useState({ lat: 17.385, lng: 78.4867 });
  const [selectedMapLocation, setSelectedMapLocation] = useState(null);
  const addFormRef = useRef(null);

  useEffect(() => {
    if (showAddForm && addFormRef.current) {
      setTimeout(() => {
        addFormRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
    }
  }, [showAddForm]);

  const requestLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(loc);
          setMapCenter(loc);
          setLocationPermission(true);
        },
        (error) => {
          console.error("Error getting location:", error);
          setUserLocation({ lat: 17.385, lng: 78.4867 });
          setMapCenter({ lat: 17.385, lng: 78.4867 });
          setLocationPermission(true);
        }
      );
    } else {
      setUserLocation({ lat: 17.385, lng: 78.4867 });
      setMapCenter({ lat: 17.385, lng: 78.4867 });
      setLocationPermission(true);
    }
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const getNearbyChargers = () => {
    const allChargers = [...chargers, ...myChargers].filter((c) => c.active);
    if (!userLocation) return allChargers;
    return allChargers
      .map((charger) => ({
        ...charger,
        distance: calculateDistance(
          userLocation.lat,
          userLocation.lng,
          charger.lat,
          charger.lng
        ),
      }))
      .sort((a, b) => a.distance - b.distance);
  };

  // Define demo credentials
  const DEMO_CREDENTIALS = {
    email: "demo@chargew.com",
    password: "demo123",
  };

  const handleLogin = (e) => {
    e.preventDefault();

    if (!loginData.email || !loginData.password) {
      alert("Please enter both email and password");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(loginData.email)) {
      alert("Please enter a valid email address");
      return;
    }

    // Check if using demo credentials
    if (
      loginData.email === DEMO_CREDENTIALS.email &&
      loginData.password === DEMO_CREDENTIALS.password
    ) {
      setIsLoggedIn(true);
      setShowLogin(false);
      setLoginData({ email: "", password: "" });
      requestLocation();
      return;
    }

    // If not using demo credentials, show message
    alert(
      "Please use the demo account to login:\n\nEmail: demo@chargew.com\nPassword: demo123"
    );
    setLoginData({
      email: DEMO_CREDENTIALS.email,
      password: DEMO_CREDENTIALS.password,
    });
  };

  const handleSignup = (e) => {
    e.preventDefault();

    if (!signupData.name || !signupData.email || !signupData.password) {
      alert("Please fill in all fields");
      return;
    }

    if (signupData.name.length < 2) {
      alert("Name must be at least 2 characters long");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(signupData.email)) {
      alert("Please enter a valid email address");
      return;
    }

    if (signupData.password.length < 6) {
      alert("Password must be at least 6 characters long");
      return;
    }

    setIsLoggedIn(true);
    setShowLogin(false);
    setSignupData({ name: "", email: "", password: "" });
    requestLocation();
  };

  const handleInputChange = (e) => {
    setNewCharger((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBookingChange = (e) => {
    setBookingDetails((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const openMapPicker = () => {
    setShowMapPicker(true);
    setSelectedMapLocation(userLocation || mapCenter);
  };

  const handleMapClick = (e) => {
    try {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const lat = mapCenter.lat + (200 - y) / 2000;
      const lng = mapCenter.lng + (x - 250) / 2000;

      // Validate coordinates
      if (
        isNaN(lat) ||
        isNaN(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        throw new Error("Invalid coordinates");
      }

      setSelectedMapLocation({ lat, lng });
    } catch (error) {
      console.error("Error selecting map location:", error);
      alert("There was an error selecting the location. Please try again.");
    }
  };

  const confirmMapLocation = () => {
    if (selectedMapLocation) {
      setNewCharger((prev) => ({
        ...prev,
        lat: selectedMapLocation.lat,
        lng: selectedMapLocation.lng,
      }));
      setShowMapPicker(false);
    }
  };

  const calculateBookingCost = () => {
    if (
      !bookingDetails.startTime ||
      !bookingDetails.endTime ||
      !selectedCharger
    )
      return 0;
    const start = new Date(`2000-01-01T${bookingDetails.startTime}`);
    const end = new Date(`2000-01-01T${bookingDetails.endTime}`);
    const hours = (end - start) / (1000 * 60 * 60);
    return Math.max(0, hours * selectedCharger.pricePerHour);
  };

  const calculateBookingHours = () => {
    if (!bookingDetails.startTime || !bookingDetails.endTime) return 0;
    const start = new Date(`2000-01-01T${bookingDetails.startTime}`);
    const end = new Date(`2000-01-01T${bookingDetails.endTime}`);
    const hours = (end - start) / (1000 * 60 * 60);
    return Math.max(0, hours);
  };

  const handleAddCharger = () => {
    try {
      // Validate power based on charger type
      const power = parseFloat(newCharger.power);
      if (isNaN(power) || power <= 0) {
        throw new Error("Power output must be a positive number");
      }

      if (newCharger.type === "Normal Charging" && power > 22) {
        throw new Error("Normal charging power cannot exceed 22kW");
      }

      if (newCharger.type === "Fast Charging" && power < 50) {
        throw new Error("Fast charging power must be at least 50kW");
      }

      // Create new charger with unique ID
      const charger = {
        ...newCharger,
        id: Date.now().toString(),
        status: "Available",
        pricePerHour: parseFloat(newCharger.price),
        active: true,
        location: `${newCharger.lat.toFixed(4)}, ${newCharger.lng.toFixed(4)}`,
        rating: 5.0,
      };

      setMyChargers([...myChargers, charger]);
      setNewCharger({
        name: "",
        type: "",
        power: "",
        price: "",
        lat: null,
        lng: null,
      });
      setShowAddForm(false);
    } catch (error) {
      alert(error.message);
    }
  };
  const toggleChargerStatus = (chargerId) => {
    setMyChargers((prev) =>
      prev.map((charger) =>
        charger.id === chargerId
          ? { ...charger, active: !charger.active }
          : charger
      )
    );
  };

  // Render the main application

  const handleBookCharger = () => {
    if (
      !bookingDetails.date ||
      !bookingDetails.startTime ||
      !bookingDetails.endTime
    ) {
      alert("Please select booking date and time");
      return;
    }

    const hours = calculateBookingHours();
    if (hours <= 0) {
      alert("End time must be after start time");
      return;
    }

    const booking = {
      id: Date.now(),
      chargerId: selectedCharger.id,
      chargerName: selectedCharger.name,
      location: selectedCharger.location,
      date: bookingDetails.date,
      startTime: bookingDetails.startTime,
      endTime: bookingDetails.endTime,
      duration: hours,
      totalCost: calculateBookingCost(),
      status: "confirmed",
    };

    setBookings([...bookings, booking]);
    setSelectedCharger(null);
    setBookingDetails({
      date: new Date().toISOString().split("T")[0],
      startTime: "09:00",
      endTime: "11:00",
    });
    setActiveTab("bookings");
  };

  const filteredChargers = getNearbyChargers().filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Landing Page and Dashboard JSX continues...
  // (Due to length limits, the full JSX is in the original artifact)
  // Copy the complete return statement from the "ChargeW App" artifact

  // Render the main application
  return (
    <div className="min-h-screen bg-gray-100 overflow-x-hidden">
      <header className="bg-gradient-to-r from-green-600 to-green-500 text-white p-4 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-4">
          <div className="flex items-center space-x-2">
            <Leaf className="w-8 h-8" />
            <h1 className="text-2xl font-bold tracking-wide">ChargeW</h1>
          </div>
          {!isLoggedIn ? (
            <button
              onClick={() => setShowLogin(true)}
              className="bg-white text-green-600 px-6 py-2 rounded-lg hover:bg-green-50
                       transition-all duration-300 hover:shadow-lg font-medium"
            >
              Login
            </button>
          ) : (
            <div className="flex items-center gap-4">
              <button
                onClick={() => setActiveTab("find")}
                className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                  activeTab === "find"
                    ? "bg-white text-green-600 shadow-lg"
                    : "text-white hover:bg-green-500/30"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  Find Chargers
                </div>
              </button>
              <button
                onClick={() => setActiveTab("my-chargers")}
                className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                  activeTab === "my-chargers"
                    ? "bg-white text-green-600 shadow-lg"
                    : "text-white hover:bg-green-500/30"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Battery className="w-4 h-4" />
                  My Chargers
                </div>
              </button>
              <button
                onClick={() => setActiveTab("bookings")}
                className={`px-4 py-2 rounded-lg transition-all duration-300 ${
                  activeTab === "bookings"
                    ? "bg-white text-green-600 shadow-lg"
                    : "text-white hover:bg-green-500/30"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  My Bookings
                </div>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="p-4 container mx-auto">
        {/* Welcome Screen */}
        {!isLoggedIn && !showLogin && (
          <div className="bg-white rounded-lg shadow-md p-8 max-w-2xl mx-auto text-center animate-fade-in">
            <h2 className="text-3xl text-gray-800 mb-4 font-bold">
              Welcome to ChargeW
            </h2>
            <p className="text-gray-600 text-lg mb-6">
              Find and book EV charging stations near you
            </p>
            <button
              onClick={() => setShowLogin(true)}
              className="bg-green-500 text-white px-8 py-3 rounded-lg hover:bg-green-600 
                       transition-all duration-300 hover:scale-105 hover:shadow-lg font-medium"
            >
              Get Started
            </button>
          </div>
        )}

        {/* Login/Signup Form */}
        {showLogin && (
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto animate-fade-in">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              {isSignup ? "Create Account" : "Login"}
            </h2>
            <form
              onSubmit={isSignup ? handleSignup : handleLogin}
              className="space-y-4"
            >
              {isSignup && (
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    placeholder="Enter your name"
                    value={signupData.name}
                    onChange={(e) =>
                      setSignupData({ ...signupData, name: e.target.value })
                    }
                  />
                </div>
              )}
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  placeholder="Enter your email"
                  value={isSignup ? signupData.email : loginData.email}
                  onChange={(e) =>
                    isSignup
                      ? setSignupData({ ...signupData, email: e.target.value })
                      : setLoginData({ ...loginData, email: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm font-medium mb-2">
                  Password
                </label>
                <input
                  type="password"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  placeholder="Enter your password"
                  value={isSignup ? signupData.password : loginData.password}
                  onChange={(e) =>
                    isSignup
                      ? setSignupData({
                          ...signupData,
                          password: e.target.value,
                        })
                      : setLoginData({ ...loginData, password: e.target.value })
                  }
                />
              </div>
              <button
                type="submit"
                className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 
                         transition-all duration-300 hover:shadow-lg font-medium mt-6"
              >
                {isSignup ? "Sign Up" : "Login"}
              </button>
            </form>
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                {isSignup
                  ? "Already have an account?"
                  : "Don't have an account?"}
                <button
                  onClick={() => setIsSignup(!isSignup)}
                  className="ml-2 text-green-600 hover:text-green-700 font-medium hover:underline focus:outline-none"
                >
                  {isSignup ? "Login" : "Sign Up"}
                </button>
              </p>
              {!isSignup && (
                <button
                  onClick={() => {
                    setLoginData({
                      email: "demo@chargew.com",
                      password: "demo123",
                    });
                  }}
                  className="text-gray-500 hover:text-gray-700 text-sm mt-4 focus:outline-none hover:underline"
                >
                  Use demo account
                </button>
              )}
            </div>
          </div>
        )}

        {isLoggedIn && activeTab === "find" && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <div className="flex items-center gap-4">
                <Search className="w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search for chargers..."
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-6">
              {filteredChargers.map((charger) => (
                <div
                  key={charger.id}
                  className="bg-white rounded-lg shadow-lg p-6 transform hover:scale-[1.02] 
                           transition-all duration-300 hover:shadow-xl border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        {charger.name}
                      </h3>
                      <p className="text-gray-600 flex items-center gap-2 mb-3">
                        <MapPin className="w-4 h-4 text-green-500" />
                        {charger.location}
                      </p>
                      <div className="flex gap-4 mb-3">
                        <span className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm">
                          <Battery className="w-4 h-4" />
                          {charger.type}
                        </span>
                        <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                          <Zap className="w-4 h-4" />
                          {charger.power}kW
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600 mb-2">
                        ₹{charger.pricePerHour}
                        <span className="text-sm text-gray-500">/hr</span>
                      </p>
                      <div className="flex items-center gap-1 justify-end text-yellow-500">
                        <Star className="w-4 h-4 fill-current" />
                        <span>{charger.rating}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={() => setSelectedCharger(charger)}
                      className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600
                               transition-all duration-300 hover:shadow-lg flex items-center gap-2"
                    >
                      Book Now
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredChargers.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  No chargers found matching your search.
                </div>
              )}
            </div>

            {/* Booking Modal */}
            {selectedCharger && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-8 max-w-lg w-full mx-4">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Book Charger</h3>
                    <button
                      onClick={() => setSelectedCharger(null)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-lg font-semibold mb-1">
                        {selectedCharger.name}
                      </h4>
                      <p className="text-gray-600 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {selectedCharger.location}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Date
                        </label>
                        <input
                          type="date"
                          name="date"
                          value={bookingDetails.date}
                          min={new Date().toISOString().split("T")[0]}
                          onChange={handleBookingChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Start Time
                        </label>
                        <input
                          type="time"
                          name="startTime"
                          value={bookingDetails.startTime}
                          onChange={handleBookingChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          End Time
                        </label>
                        <input
                          type="time"
                          name="endTime"
                          value={bookingDetails.endTime}
                          onChange={handleBookingChange}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                      </div>
                      <div className="flex items-end">
                        <div className="w-full">
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Total Cost
                          </label>
                          <div className="text-2xl font-bold text-green-600">
                            ₹{calculateBookingCost()}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-4 mt-8">
                      <button
                        onClick={() => setSelectedCharger(null)}
                        className="px-6 py-2 text-gray-600 hover:text-gray-800"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleBookCharger}
                        className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 
                                 transition-all duration-300 hover:shadow-lg flex items-center gap-2"
                      >
                        Confirm Booking
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {isLoggedIn && activeTab === "my-chargers" && (
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">My Chargers</h2>
              <button
                onClick={() => setShowAddForm(true)}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600
                         flex items-center gap-2 transform hover:scale-105 transition-transform duration-200 shadow-md"
              >
                <Plus className="w-4 h-4" />
                Add Charger
              </button>
            </div>

            {showAddForm && (
              <div
                ref={addFormRef}
                className="bg-white rounded-lg shadow-lg p-8 mb-8 animate-fade-in"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold">Add New Charger</h3>
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Charger Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={newCharger.name}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., Home Fast Charger"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Charger Type
                    </label>
                    <select
                      name="type"
                      value={newCharger.type}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    >
                      <option value="">Select Type</option>
                      <option value="Normal Charging">
                        Normal Charging (AC - Up to 22kW)
                      </option>
                      <option value="Fast Charging">
                        Fast Charging (DC - 50kW+)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Power Output (kW)
                    </label>
                    <input
                      type="number"
                      name="power"
                      value={newCharger.power}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., 7.4"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price per Hour (₹)
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={newCharger.price}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., 150"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <button
                    onClick={openMapPicker}
                    className="w-full p-3 border border-gray-300 rounded-lg text-left flex items-center gap-2 hover:bg-gray-50"
                  >
                    <MapPin className="w-5 h-5 text-gray-400" />
                    {newCharger.lat
                      ? `Selected: ${newCharger.lat.toFixed(
                          4
                        )}, ${newCharger.lng.toFixed(4)}`
                      : "Click to select location on map"}
                  </button>
                </div>

                {showMapPicker && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold">Select Location</h3>
                        <button
                          onClick={() => setShowMapPicker(false)}
                          className="text-gray-500 hover:text-gray-700"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                      <div
                        className="w-full h-96 bg-gray-100 rounded-lg mb-4 relative cursor-crosshair"
                        onClick={handleMapClick}
                      >
                        {/* Simplified map visualization */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-gray-400">
                            Click to select location
                          </div>
                        </div>
                        {selectedMapLocation && (
                          <div
                            className="absolute w-4 h-4 bg-green-500 rounded-full transform -translate-x-2 -translate-y-2"
                            style={{
                              left:
                                (selectedMapLocation.lng - mapCenter.lng) *
                                  2000 +
                                250,
                              top:
                                200 -
                                (selectedMapLocation.lat - mapCenter.lat) *
                                  2000,
                            }}
                          />
                        )}
                      </div>
                      <div className="flex justify-end gap-4">
                        <button
                          onClick={() => setShowMapPicker(false)}
                          className="px-4 py-2 text-gray-600 hover:text-gray-800"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={confirmMapLocation}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                        >
                          Confirm Location
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-8 flex justify-end gap-4">
                  <button
                    onClick={() => setShowAddForm(false)}
                    className="px-6 py-2 text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddCharger}
                    className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 
                             transform hover:scale-105 transition-all duration-200 shadow-md"
                  >
                    Add Charger
                  </button>
                </div>
              </div>
            )}

            <div className="grid gap-6">
              {myChargers.map((charger) => (
                <div
                  key={charger.id}
                  className="bg-white rounded-lg shadow-lg p-6 transform hover:scale-[1.02] 
                           transition-all duration-300 hover:shadow-xl border border-gray-100"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold mb-2 text-gray-800">
                        {charger.name}
                      </h3>
                      <p className="text-gray-600 flex items-center gap-2 mb-3">
                        <MapPin className="w-4 h-4 text-green-500" />
                        {charger.location}
                      </p>
                      <div className="flex gap-4 mb-3">
                        <span className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm">
                          <Battery className="w-4 h-4" />
                          {charger.type}
                        </span>
                        <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
                          <Zap className="w-4 h-4" />
                          {charger.power}kW
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600 mb-2">
                        ₹{charger.pricePerHour}
                        <span className="text-sm text-gray-500">/hr</span>
                      </p>
                      <button
                        onClick={() => toggleChargerStatus(charger.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300
                          ${
                            charger.active
                              ? "bg-green-100 text-green-600 hover:bg-green-200"
                              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                          } shadow-sm hover:shadow focus:outline-none focus:ring-2 focus:ring-offset-2
                          ${
                            charger.active
                              ? "focus:ring-green-500"
                              : "focus:ring-gray-500"
                          }`}
                      >
                        {charger.active ? (
                          <>
                            <ToggleRight className="w-5 h-5" />
                            <span className="font-medium">Active</span>
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="w-5 h-5" />
                            <span className="font-medium">Inactive</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {isLoggedIn && activeTab === "bookings" && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">My Bookings</h2>
            <div className="grid gap-6">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-white rounded-lg shadow-md p-6"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-semibold mb-2">
                        {booking.chargerName}
                      </h3>
                      <p className="text-gray-600 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {booking.location}
                      </p>
                      <div className="mt-2 flex gap-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {booking.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {booking.startTime} - {booking.endTime}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">
                        ₹{booking.totalCost}
                      </p>
                      <span className="inline-block px-3 py-1 bg-green-100 text-green-600 rounded-full">
                        {booking.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {bookings.length === 0 && (
                <p className="text-gray-500 text-center">No bookings yet</p>
              )}
            </div>
          </div>
        )}
        {/* Additional features or modals can be added here */}
      </main>
    </div>
  );
};

const WrappedApp = () => (
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

export default WrappedApp;
