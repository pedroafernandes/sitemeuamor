"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Lugar } from "@/lib/lugares";

// icones default do Leaflet quebram com bundlers (Webpack/Turbopack); aponta pro CDN
const iconePadrao = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const CENTRO_PADRAO: [number, number] = [-23.5505, -46.6333]; // Sao Paulo, usado quando nao ha lugares ainda

interface Props {
  lugares: Lugar[];
  novoPin: { lat: number; lng: number } | null;
  onClicarMapa: (lat: number, lng: number) => void;
}

function CapturaClique({ onClicarMapa }: { onClicarMapa: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClicarMapa(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function CentralizarEm({ pin }: { pin: { lat: number; lng: number } | null }) {
  const mapa = useMap();
  useEffect(() => {
    if (pin) mapa.flyTo([pin.lat, pin.lng], 16);
  }, [pin, mapa]);
  return null;
}

export default function MapaLugares({ lugares, novoPin, onClicarMapa }: Props) {
  const centro: [number, number] =
    lugares.length > 0 ? [lugares[0].latitude, lugares[0].longitude] : CENTRO_PADRAO;

  return (
    <MapContainer center={centro} zoom={12} scrollWheelZoom className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <CapturaClique onClicarMapa={onClicarMapa} />
      <CentralizarEm pin={novoPin} />

      {lugares.map((lugar) => (
        <Marker key={lugar.id} position={[lugar.latitude, lugar.longitude]} icon={iconePadrao}>
          <Popup>
            <strong>{lugar.nome}</strong>
            <br />
            {lugar.status === "ja_fomos" ? "Já fomos" : "Queremos ir"}
          </Popup>
        </Marker>
      ))}

      {novoPin && <Marker position={[novoPin.lat, novoPin.lng]} icon={iconePadrao} />}
    </MapContainer>
  );
}
