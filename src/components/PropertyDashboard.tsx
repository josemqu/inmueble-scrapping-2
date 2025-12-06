'use client'

import { Property } from '@/lib/api'
import DynamicMap from '@/components/DynamicMap'
import PropertyCard from '@/components/PropertyCard'
import FilterBar from '@/components/FilterBar'
import PropertyModal from '@/components/PropertyModal'
import { useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'

interface PropertyDashboardProps {
  initialProperties: Property[]
}

export default function PropertyDashboard({ initialProperties }: PropertyDashboardProps) {
  const searchParams = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)

  // Filter Logic
  const filteredProperties = useMemo(() => {
    const mode = searchParams.get('mode') || 'all'
    const status = searchParams.get('status') || 'all'
    const propertyTypeParam = searchParams.get('propertyType') || 'all'
    const minPrice = searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : null
    const maxPrice = searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : null
    const minSize = searchParams.get('minSize') ? parseFloat(searchParams.get('minSize')!) : null
    const maxSize = searchParams.get('maxSize') ? parseFloat(searchParams.get('maxSize')!) : null

    console.log('Filter values:', { minPrice, maxPrice, minSize, maxSize })

    return initialProperties.filter(p => {
      // Mode Filter
      if (mode !== 'all' && p.type !== mode) return false

      // Status Filter
      if (status === 'available') {
         // Exclude if it has "Vendido" or "Reservado" status
         if (p.statuses.some(s => s.toLowerCase().includes('vendido') || s.toLowerCase().includes('reservado'))) return false;
      }
      if (status === 'reserved') {
         // Include ONLY if it has "Reservado" status
         if (!p.statuses.some(s => s.toLowerCase().includes('reservado'))) return false;
      }
      if (status === 'sold') {
         // Include ONLY if it has "Vendido" status
         if (!p.statuses.some(s => s.toLowerCase().includes('vendido'))) return false;
      }

      // Property Type Filter
      if (propertyTypeParam !== 'all') {
        const propertyTypeLower = p.propertyType.toLowerCase()
        if (!propertyTypeLower.includes(propertyTypeParam.toLowerCase())) return false
      }

      // Price Filter - only apply if values are valid numbers > 0
      if (minPrice !== null && !isNaN(minPrice) && minPrice > 0) {
        if (p.price < minPrice) {
          console.log(`Property ${p.id} filtered out: price ${p.price} < minPrice ${minPrice}`)
          return false
        }
      }
      if (maxPrice !== null && !isNaN(maxPrice) && maxPrice > 0) {
        if (p.price > maxPrice) {
          console.log(`Property ${p.id} filtered out: price ${p.price} > maxPrice ${maxPrice}`)
          return false
        }
      }
      
      // Size Filter - only apply if values are valid numbers > 0
      if (minSize !== null && !isNaN(minSize) && minSize > 0) {
        if (p.size < minSize) {
          console.log(`Property ${p.id} filtered out: size ${p.size} < minSize ${minSize}`)
          return false
        }
      }
      if (maxSize !== null && !isNaN(maxSize) && maxSize > 0) {
        if (p.size > maxSize) {
          console.log(`Property ${p.id} filtered out: size ${p.size} > maxSize ${maxSize}`)
          return false
        }
      }

      return true
    })
  }, [initialProperties, searchParams])

  return (
      <div className="flex flex-col h-full bg-slate-950">
          {/* Header & Controls */}
          <header className="flex-none flex flex-col gap-4 mb-4 p-4 md:px-6 md:pt-6">
            <div className="flex justify-between items-center">
                <div>
                <h1 className="text-3xl md:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500 tracking-tight">
                    Propiedades <span className="text-white">MDP</span>
                </h1>
                <p className="text-slate-400 font-medium tracking-wide text-sm mt-1">
                    {filteredProperties.length} propiedades encontradas
                </p>
                </div>
                <div className="flex gap-3">
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={`px-4 py-2 border rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${showFilters ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                    Filtros {showFilters ? 'Activos' : ''}
                </button>
                </div>
            </div>

            {/* Collapsible Filter Bar */}
            {showFilters && (
                <FilterBar />
            )}
          </header>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 px-4 md:px-6 pb-4 md:pb-6 overflow-hidden">
            {/* Sidebar List */}
            <div className="lg:col-span-4 xl:col-span-3 flex flex-col min-h-0 bg-slate-900/50 rounded-2xl border border-white/5 overflow-hidden">
              <div className="overflow-y-auto space-y-4 h-full p-4 scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-slate-700">
                {filteredProperties.map(property => (
                  <PropertyCard 
                    key={property.id} 
                    property={property}
                    onViewDetails={() => setSelectedProperty(property)}
                  />
                ))}
                {filteredProperties.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-40 text-slate-500 text-sm">
                    <p>No se encontraron resultados.</p>
                    <button 
                        onClick={() => setShowFilters(true)}
                        className="text-emerald-500 hover:underline mt-2"
                    >
                        Ajustar filtros
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Map View */}
            <div className="lg:col-span-8 xl:col-span-9 h-full rounded-2xl overflow-hidden relative shadow-2xl border border-white/10 bg-slate-900">
              <DynamicMap properties={filteredProperties} />
            </div>
          </div>

          {/* Property Modal */}
          <PropertyModal 
            property={selectedProperty} 
            onClose={() => setSelectedProperty(null)} 
          />
      </div>
  )
}
