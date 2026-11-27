import { useEffect } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { translate } from '../i18n'

const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

const currentLocationIcon = L.divIcon({
  className: 'current-location-map-marker',
  html: '<span></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

function MapFocus({ origin, destination, route }) {
  const map = useMap()

  useEffect(() => {
    if (route?.geometry?.coordinates?.length) {
      const positions = route.geometry.coordinates.map(([longitude, latitude]) => [latitude, longitude])
      map.fitBounds(L.latLngBounds(positions), { padding: [36, 36], maxZoom: 15 })
    } else if (origin && destination) {
      map.fitBounds([
        [origin.latitude, origin.longitude],
        [destination.latitude, destination.longitude],
      ], { padding: [36, 36], maxZoom: 15 })
    } else if (origin) {
      map.setView([origin.latitude, origin.longitude], 14)
    } else if (destination) {
      map.setView([destination.latitude, destination.longitude], 14)
    }
  }, [destination, map, origin, route])

  return null
}

function DestinationPicker({ onSelect, language, selectingOrigin }) {
  useMapEvents({
    click(event) {
      onSelect({
        name: translate(selectingOrigin ? 'Selected starting point' : 'Selected map point', language),
        label: `${event.latlng.lat.toFixed(5)}, ${event.latlng.lng.toFixed(5)}`,
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      }, selectingOrigin)
    },
  })

  return null
}

export default function MapRoutingView({
  origin,
  destination,
  route,
  onSelectMapPoint,
  selectingOrigin,
  originLabel,
  language,
}) {
  const center = origin
    ? [origin.latitude, origin.longitude]
    : destination
      ? [destination.latitude, destination.longitude]
      : [17.6868, 83.2185]

  const routePositions = route?.geometry?.coordinates?.map(
    ([longitude, latitude]) => [latitude, longitude],
  ) || []

  return (
    <MapContainer center={center} zoom={12} scrollWheelZoom className="routing-leaflet-map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapFocus origin={origin} destination={destination} route={route} />
      <DestinationPicker onSelect={onSelectMapPoint} language={language} selectingOrigin={selectingOrigin} />
      {routePositions.length > 1 && (
        <Polyline positions={routePositions} pathOptions={{ color: '#1677ff', weight: 6, opacity: 0.9 }} />
      )}
      {origin && (
        <Marker position={[origin.latitude, origin.longitude]} icon={currentLocationIcon}>
          <Popup>{originLabel || translate('Your current location', language)}</Popup>
        </Marker>
      )}
      {destination && (
        <Marker position={[destination.latitude, destination.longitude]} icon={defaultIcon}>
          <Popup>{destination.name}</Popup>
        </Marker>
      )}
    </MapContainer>
  )
}
