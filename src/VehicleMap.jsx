import React, { useState, useEffect, useRef } from "react";
import { MapContainer, TileLayer, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { calculateSpeedKmH, calculateTotalDistanceKm } from "./utils";
import AnimatedMarker from "./AnimatedMarker";

const INITIAL_CENTER = [17.385044, 78.486671];

// Larger & centered car icon
const vehicleIcon = L.divIcon({
  html: '<span style="font-size: 28px; color: #dc2626; display: inline-block; transition: transform 0.3s ease;">🚗</span>',
  className: "",
  iconSize: [45, 45],
  iconAnchor: [22, 22],
});

export default function VehicleMap() {
  const [routeData, setRouteData] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [followVehicle, setFollowVehicle] = useState(true);
  const intervalRef = useRef(null);

  // Fetch dummy route data
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch("/dummy-route.json");
        const data = await res.json();
        setRouteData(
          data.map((p) => ({
            lat: p.latitude,
            lng: p.longitude,
            timestamp: p.timestamp,
          }))
        );
      } catch (err) {
        console.error("Error loading route data:", err);
      }
    };
    loadData();
  }, []);

  // Simulate vehicle movement
  useEffect(() => {
    if (isPlaying && routeData.length > 0 && currentIndex < routeData.length - 1) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, currentIndex, routeData]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const resetSimulation = () => {
    setIsPlaying(false);
    setCurrentIndex(0);
  };

  const currentPosition = routeData[currentIndex] || routeData[0];
  const traveledPath = routeData.slice(0, currentIndex + 1).map((p) => [p.lat, p.lng]);
  const fullRoute = routeData.map((p) => [p.lat, p.lng]);
  const speed = calculateSpeedKmH(currentIndex, routeData);
  const totalDistance = calculateTotalDistanceKm(currentIndex, routeData);

  const progress =
    routeData.length > 1
      ? ((currentIndex / (routeData.length - 1)) * 100).toFixed(0)
      : 0;

  return (
    <div className="relative w-screen h-screen">
      {/* Map Section */}
      <MapContainer
        center={INITIAL_CENTER}
        zoom={16}
        scrollWheelZoom={true}
        className="absolute top-0 left-0 w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {routeData.length > 0 && (
          <>
            {/* Full route (gray) */}
            <Polyline
              positions={fullRoute}
              pathOptions={{ color: "gray", weight: 3, opacity: 0.6 }}
            />

            {/* Traveled route (red) */}
            <Polyline
              positions={traveledPath}
              pathOptions={{ color: "red", weight: 5, opacity: 0.9 }}
            />

            {/* Animated Car Marker */}
            <AnimatedMarker
              position={[currentPosition?.lat, currentPosition?.lng]}
              icon={vehicleIcon}
              duration={1000}
              follow={followVehicle}
            />
          </>
        )}
      </MapContainer>

      {/* Vehicle Status Panel */}
      <div
        className="
          absolute z-[9999]
          bg-white/95 backdrop-blur-md shadow-2xl rounded-2xl border border-gray-200
          w-72 transition-all duration-300 ease-in-out
          max-sm:bottom-4 max-sm:right-1/2 max-sm:translate-x-1/2 max-sm:top-auto
        "
        style={{
          top: "2rem",
          right: "2rem",
          padding: "1.5rem",
          minHeight: "430px",
        }}
      >
        <h2 className="text-lg font-bold mb-3 text-gray-800 border-b border-gray-300 pb-2">
          Vehicle Status
        </h2>

        {currentPosition && (
          <div className="text-sm space-y-2 mt-2">
            <p>
              <strong>Lat:</strong> {currentPosition.lat.toFixed(6)}
            </p>
            <p>
              <strong>Lng:</strong> {currentPosition.lng.toFixed(6)}
            </p>
            <p>
              <strong>Timestamp:</strong>{" "}
              {new Date(currentPosition.timestamp).toLocaleTimeString()}
            </p>
            <p>
              <strong>Speed:</strong>{" "}
              <span
                className={`font-semibold ${
                  parseFloat(speed) > 20 ? "text-red-600" : "text-green-600"
                }`}
              >
                {speed} km/h
              </span>
            </p>
            <p>
              <strong>Distance:</strong>{" "}
              <span className="font-semibold text-blue-600">
                {totalDistance} km
              </span>
            </p>
          </div>
        )}

        {/* Route Progress (inline percentage) */}
        <div className="mt-6">
          <p className="text-xs font-semibold mb-2 text-gray-600">
            Route Progress : {progress}%
          </p>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 to-cyan-400 h-3 rounded-full transition-all duration-500 ease-linear"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={togglePlay}
            className={`flex-1 py-2.5 rounded-lg font-semibold text-white shadow-md hover:shadow-lg transition-all duration-200 focus:ring-2 focus:ring-offset-2 active:scale-95 ${
              isPlaying
                ? "bg-red-500 hover:bg-red-600 focus:ring-red-400"
                : "bg-green-500 hover:bg-green-600 focus:ring-green-400"
            }`}
          >
            {isPlaying ? "Pause" : "Play"}
          </button>

          <button
            onClick={resetSimulation}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 active:scale-95"
          >
            Reset
          </button>
        </div>

        {/* Follow Toggle */}
        <div className="mt-4 pt-2 border-t border-gray-200">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <input
              type="checkbox"
              checked={followVehicle}
              onChange={() => setFollowVehicle((prev) => !prev)}
              className="accent-blue-600"
            />
            Follow Vehicle
          </label>
        </div>
      </div>
    </div>
  );
}
