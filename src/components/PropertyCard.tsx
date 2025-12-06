import { Property } from '@/lib/api'
import { MapPin, Bed, Maximize } from 'lucide-react'

interface PropertyCardProps {
  property: Property
  onViewDetails?: () => void
}

export default function PropertyCard({ property, onViewDetails }: PropertyCardProps) {
  return (
    <div 
      id={`property-${property.id}`}
      onClick={onViewDetails}
      className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-xl p-4 shadow-sm hover:shadow-md transition-all border border-gray-100 dark:border-gray-700 cursor-pointer group"
    >
      <div className="relative h-48 mb-4 rounded-lg overflow-hidden">
        <img 
          src={property.images[0] || 'https://placehold.co/600x400?text=No+Image'} 
          alt={property.title}
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-2 right-2 bg-emerald-500 text-white px-2 py-1 rounded-md text-sm font-medium">
          {property.type === 'sale' ? 'En Venta' : 'Alquiler'}
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex justify-between items-start">
          <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 line-clamp-1">{property.title}</h3>
          <p className="text-emerald-600 dark:text-emerald-400 font-bold whitespace-nowrap">
            {property.currency} {property.price.toLocaleString()}
          </p>
        </div>
        
        <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
          <MapPin size={16} className="mr-1" />
          <span className="truncate">{property.location.address || 'Sin dirección'}</span>
        </div>
        
        <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2">
          {property.description || 'Sin descripción disponible.'}
        </p>
        
        <div className="flex gap-4 pt-2 border-t border-gray-100 dark:border-gray-700 mt-3 text-sm text-gray-500">
          <div className="flex items-center gap-1">
            <Bed size={16} />
            <span>{property.bedrooms > 0 ? `${property.bedrooms} Bed` : '- Bed'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Maximize size={16} />
            <span>{property.size > 0 ? `${property.size}m²` : '- m²'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
