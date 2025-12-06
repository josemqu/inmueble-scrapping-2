'use client'

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { Property } from '@/lib/api'
import L from 'leaflet'

interface PropertyMapProps {
  properties: Property[]
}

// Custom minimalist marker function
const createCustomIcon = () => {
  return L.divIcon({
    className: 'custom-marker-clean',
    html: `<span class="marker-pin"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  })
}

export default function PropertyMap({ properties }: PropertyMapProps) {
  // Center on Mar del Plata
  const center: [number, number] = [-38.0055, -57.5426]

  return (
    <div className="h-full w-full rounded-xl overflow-hidden shadow-2xl border border-white/10 relative group">
       <style jsx global>{`
        /* Map Tiles Dark Mode Filter */
        .map-tiles {
          filter: brightness(0.5) invert(1) contrast(3) hue-rotate(300deg) saturate(0.3) brightness(0.7);
        }

        /* Minimalist Modern Marker */
        .custom-marker-clean {
          background: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .marker-pin {
          width: 14px;
          height: 14px;
          background-color: #10b981; /* emerald-500 */
          border: 2px solid #ffffff;
          border-radius: 50%;
          box-shadow: 0 0 10px rgba(16, 185, 129, 0.6);
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          position: relative;
        }
        /* Pulse effect for subtle liveliness */
        .marker-pin::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          border: 1px solid #10b981;
          opacity: 0;
          animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        }
        @keyframes pulse-ring {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 0.8; }
          100% { transform: translate(-50%, -50%) scale(2.5); opacity: 0; }
        }
        
        /* Hover Effect on Marker (via parent class usually, but direct here) */
        .leaflet-marker-icon:hover .marker-pin {
          transform: scale(1.3);
          background-color: #34d399; /* emerald-400 */
          box-shadow: 0 0 15px rgba(52, 211, 153, 0.8);
        }

        /* Custom Dark Tooltip/Popup */
        .leaflet-popup-content-wrapper, .leaflet-popup-tip {
          background-color: #1e293b !important; /* slate-800 */
          color: #f8fafc !important; /* slate-50 */
          border: 1px solid #334155; /* slate-700 */
          border-radius: 12px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5) !important;
        }
        .leaflet-popup-tip {
           /* Fix tip border visualization if needed, or keeping default matches bg */
        }
        .leaflet-container a.leaflet-popup-close-button {
          color: #cbd5e1 !important; /* slate-300 */
          font-size: 18px !important;
          padding: 8px !important;
          width: 24px !important;
          height: 24px !important;
        }
        .leaflet-popup-content {
          margin: 0 !important;
          width: 280px !important;
        }
      `}</style>

      <MapContainer 
        center={center} 
        zoom={13} 
        style={{ height: '100%', width: '100%', background: '#0f172a' }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          className="map-tiles"
        />
        {properties.filter(p => p.location.lat !== 0 && p.location.lng !== 0).map((property) => (
          <Marker 
            key={property.id} 
            position={[property.location.lat, property.location.lng]}
            icon={createCustomIcon()}
          >
            <Popup className="custom-popup">
              <div className="flex flex-col overflow-hidden rounded-xl">
                {/* Image Header */}
                <div className="relative h-36 w-full bg-slate-700">
                  {property.images[0] ? (
                    <img 
                      src={property.images[0]} 
                      alt={property.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                     <div className="flex items-center justify-center h-full text-slate-500">
                       <span className="text-xs font-medium">Sin Imagen</span>
                     </div>
                  )}
                  <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-white border border-slate-600">
                    {property.type === 'rent' ? 'Alquiler' : 'Venta'}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 bg-slate-800">
                  <h3 className="font-bold text-sm leading-snug mb-2 text-white line-clamp-2" title={property.title}>
                    {property.title}
                  </h3>
                  
                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-emerald-400 font-bold text-lg">
                      {property.currency} {property.price.toLocaleString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs text-slate-400 mb-4 border-t border-slate-700 pt-3">
                     <div className="flex flex-col items-center gap-1">
                        <span className="text-slate-500">Sup.</span>
                        <span className="font-medium text-slate-200">{property.size > 0 ? property.size : '-'} m²</span>
                     </div>
                     <div className="flex flex-col items-center gap-1 border-l border-slate-700 px-2">
                        <span className="text-slate-500">Dorm.</span>
                        <span className="font-medium text-slate-200">{property.bedrooms > 0 ? property.bedrooms : '-'}</span>
                     </div>
                     <div className="flex flex-col items-center gap-1 border-l border-slate-700">
                        <span className="text-slate-500">Baños</span>
                        <span className="font-medium text-slate-200">{property.bathrooms > 0 ? property.bathrooms : '-'}</span>
                     </div>
                  </div>

                  <a 
                    href={`#property-${property.id}`} 
                    className="block w-full text-center py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-md transition-all transform active:scale-95 hover:shadow-lg"
                  >
                    Ver Detalles
                  </a>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
