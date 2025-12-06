'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useDebounce } from 'use-debounce'

export default function FilterBar() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [mode, setMode] = useState(searchParams.get('mode') || 'all')
  const [status, setStatus] = useState(searchParams.get('status') || 'all')
  const [propertyTypeFilter, setPropertyTypeFilter] = useState(searchParams.get('propertyType') || 'all')
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [minSize, setMinSize] = useState(searchParams.get('minSize') || '')
  const [maxSize, setMaxSize] = useState(searchParams.get('maxSize') || '')

  // Debounce inputs to avoid too many URL updates
  const [debouncedMinPrice] = useDebounce(minPrice, 500)
  const [debouncedMaxPrice] = useDebounce(maxPrice, 500)
  const [debouncedMinSize] = useDebounce(minSize, 500)
  const [debouncedMaxSize] = useDebounce(maxSize, 500)

  // Update URL when debounced values change
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    
    if (mode && mode !== 'all') params.set('mode', mode)
    else params.delete('mode')

    if (status && status !== 'all') params.set('status', status)
    else params.delete('status')

    if (propertyTypeFilter && propertyTypeFilter !== 'all') params.set('propertyType', propertyTypeFilter)
    else params.delete('propertyType')

    if (debouncedMinPrice) params.set('minPrice', debouncedMinPrice)
    else params.delete('minPrice')

    if (debouncedMaxPrice) params.set('maxPrice', debouncedMaxPrice)
    else params.delete('maxPrice')

    if (debouncedMinSize) params.set('minSize', debouncedMinSize)
    else params.delete('minSize')

    if (debouncedMaxSize) params.set('maxSize', debouncedMaxSize)
    else params.delete('maxSize')

    router.push(`?${params.toString()}`, { scroll: false })
  }, [mode, status, propertyTypeFilter, debouncedMinPrice, debouncedMaxPrice, debouncedMinSize, debouncedMaxSize, router, searchParams])

  return (
    <div className="bg-white/5 dark:bg-slate-900/80 backdrop-blur-md border border-white/10 p-4 rounded-xl shadow-lg mb-6 animate-in fade-in slide-in-from-top-4 duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
        
        {/* Mode Selector */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Operación</label>
          <select 
            value={mode} 
            onChange={(e) => setMode(e.target.value)}
            className="bg-slate-800 border-slate-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block w-full p-2.5"
          >
            <option value="all">Todos</option>
            <option value="sale">Venta</option>
            <option value="rent">Alquiler</option>
          </select>
        </div>

        {/* Status Selector */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Estado</label>
          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)}
            className="bg-slate-800 border-slate-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block w-full p-2.5"
          >
            <option value="all">Todos</option>
            <option value="available">Disponibles</option>
            <option value="reserved">Reservados</option>
            <option value="sold">Vendidos</option>
          </select>
        </div>

        {/* Property Type Selector */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tipo</label>
          <select 
            value={propertyTypeFilter} 
            onChange={(e) => setPropertyTypeFilter(e.target.value)}
            className="bg-slate-800 border-slate-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block w-full p-2.5"
          >
            <option value="all">Todos</option>
            <option value="casa">Casa</option>
            <option value="departamento">Departamento</option>
            <option value="ph">PH</option>
            <option value="terreno">Terreno</option>
            <option value="local">Local</option>
            <option value="oficina">Oficina</option>
          </select>
        </div>

        {/* Price Range */}
        <div className="flex flex-col gap-1.5 lg:col-span-2">
           <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Precio (USD) - Min / Max</label>
           <div className="flex gap-2">
             <input 
               type="number" 
               placeholder="Min" 
               value={minPrice}
               onChange={(e) => setMinPrice(e.target.value)}
               className="bg-slate-800 border-slate-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block w-full p-2.5"
             />
             <input 
               type="number" 
               placeholder="Max" 
               value={maxPrice}
               onChange={(e) => setMaxPrice(e.target.value)}
               className="bg-slate-800 border-slate-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block w-full p-2.5"
             />
           </div>
        </div>

        {/* Size Range */}
        <div className="flex flex-col gap-1.5 lg:col-span-2">
           <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Superficie (m²) - Min / Max</label>
           <div className="flex gap-2">
             <input 
               type="number" 
               placeholder="Min" 
               value={minSize}
               onChange={(e) => setMinSize(e.target.value)}
               className="bg-slate-800 border-slate-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block w-full p-2.5"
             />
             <input 
               type="number" 
               placeholder="Max" 
               value={maxSize}
               onChange={(e) => setMaxSize(e.target.value)}
               className="bg-slate-800 border-slate-700 text-white text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block w-full p-2.5"
             />
           </div>
        </div>

      </div>
    </div>
  )
}
