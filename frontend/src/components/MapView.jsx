import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'

const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function Focus({ center }) {
  const map = useMap()
  useEffect(() => {
    if (center) map.setView(center, 13)
  }, [center, map])
  return null
}

export default function MapView({ places = [], center = [17.6868, 83.2185], zoom = 12, height = '420px' }) {
  return (
    <div style={{ height }} className="map-frame">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom style={{ height: '100%', width: '100%' }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Focus center={center} />
        {places.filter((p) => p.latitude && p.longitude).map((place, index) => (
          <Marker key={`${place.name}-${index}`} position={[place.latitude, place.longitude]} icon={defaultIcon}>
            <Popup><b>{place.name}</b>{place.description && <p>{place.description}</p>}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
