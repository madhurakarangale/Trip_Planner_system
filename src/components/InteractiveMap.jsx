import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet marker icon issue in React
const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export const InteractiveMap = ({ destinations = [], selectedLat = 20.0, selectedLng = 0.0, zoom = 2 }) => {
  return (
    <div className="w-full h-80 rounded-2xl overflow-hidden border border-slate-800 shadow-xl relative">
      <MapContainer
        center={[selectedLat, selectedLng]}
        zoom={zoom}
        scrollWheelZoom={false}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {destinations.map((dest) => (
          <Marker
            key={dest.id}
            position={[dest.lat || 48.8566, dest.lng || 2.3522]}
            icon={customIcon}
          >
            <Popup className="custom-popup">
              <div className="p-1 max-w-xs">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-24 object-cover rounded-lg mb-2"
                />
                <h4 className="font-bold text-slate-900 text-sm">{dest.name}, {dest.country}</h4>
                <p className="text-xs text-slate-600 font-medium">{dest.category} • ⭐ {dest.rating}</p>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{dest.description}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
