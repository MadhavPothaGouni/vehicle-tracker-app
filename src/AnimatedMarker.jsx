import React, { useEffect, useRef } from "react";
import { Marker, useMap } from "react-leaflet";
import L from "leaflet";

export default function AnimatedMarker({ position, icon, duration = 1000, follow = true }) {
  const markerRef = useRef(null);
  const map = useMap();
  const prevPos = useRef(position);
  const rotationRef = useRef(0);

  // Helper to calculate bearing between two coordinates
  const calculateBearing = (start, end) => {
    if (!start || !end) return 0;
    const lat1 = (start.lat * Math.PI) / 180;
    const lat2 = (end.lat * Math.PI) / 180;
    const dLon = ((end.lng - start.lng) * Math.PI) / 180;
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x =
      Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    const brng = (Math.atan2(y, x) * 180) / Math.PI;
    return (brng + 360) % 360; // normalize 0–360°
  };

  useEffect(() => {
    if (!markerRef.current || !position) return;

    const marker = markerRef.current;
    const startLatLng = marker.getLatLng();
    const endLatLng = L.latLng(position);

    // Calculate new bearing
    const bearing = calculateBearing(startLatLng, endLatLng);
    rotationRef.current = bearing;

    // Smooth animation
    const startTime = performance.now();
    const animate = (currentTime) => {
      const progress = Math.min(1, (currentTime - startTime) / duration);
      const lat = startLatLng.lat + (endLatLng.lat - startLatLng.lat) * progress;
      const lng = startLatLng.lng + (endLatLng.lng - startLatLng.lng) * progress;
      marker.setLatLng([lat, lng]);

      // Apply rotation using CSS transform
      const iconEl = marker._icon?.querySelector("span");
      if (iconEl) {
        iconEl.style.transform = `rotate(${rotationRef.current}deg)`;
        iconEl.style.transition = "transform 0.5s linear";
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        marker.setLatLng(endLatLng);
        prevPos.current = endLatLng;
      }
    };

    requestAnimationFrame(animate);

    // Optional: auto-follow map
    if (follow) map.panTo(endLatLng, { animate: true, duration: 1 });
  }, [position, duration, map, follow]);

  return <Marker ref={markerRef} position={position} icon={icon} />;
}
