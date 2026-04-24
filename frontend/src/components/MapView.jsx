import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { useEffect } from 'react';
import L from 'leaflet';

// Fix default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const brandIcon = new L.DivIcon({
  className: '',
  html: `<div style="background:#f97316;width:32px;height:32px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;">
    <span style="transform:rotate(45deg);color:white;font-weight:700;font-size:14px;">🔧</span>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

const Recenter = ({ lat, lng }) => {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) map.setView([lat, lng], map.getZoom());
  }, [lat, lng, map]);
  return null;
};

const MapView = ({ mechanics = [], center, zoom = 12, height = '400px', singleMarker }) => {
  const defaultCenter = center || { lat: 17.385, lng: 78.4867 }; // Hyderabad

  if (singleMarker) {
    return (
      <MapContainer
        center={[singleMarker.lat, singleMarker.lng]}
        zoom={15}
        style={{ height, width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <Marker position={[singleMarker.lat, singleMarker.lng]} icon={brandIcon}>
          <Popup>{singleMarker.label || 'Location'}</Popup>
        </Marker>
      </MapContainer>
    );
  }

  return (
    <MapContainer
      center={[defaultCenter.lat, defaultCenter.lng]}
      zoom={zoom}
      style={{ height, width: '100%' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <Recenter lat={defaultCenter.lat} lng={defaultCenter.lng} />
      {mechanics.map(
        (m) =>
          m.location?.lat && (
            <Marker
              key={m._id}
              position={[m.location.lat, m.location.lng]}
              icon={brandIcon}
            >
              <Popup>
                <div className="min-w-[150px]">
                  <div className="font-semibold">{m.shopName}</div>
                  <div className="text-xs text-gray-600">⭐ {m.rating?.toFixed(1)} ({m.totalReviews})</div>
                  <a href={`/mechanics/${m._id}`} className="text-brand-500 text-xs font-medium">
                    View details →
                  </a>
                </div>
              </Popup>
            </Marker>
          )
      )}
    </MapContainer>
  );
};

export default MapView;
