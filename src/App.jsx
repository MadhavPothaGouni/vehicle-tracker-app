import React from "react";
import VehicleMap from "./VehicleMap";

export default function App() {
  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Fullscreen Map with Floating Controls */}
      <VehicleMap />
    </div>
  );
}
