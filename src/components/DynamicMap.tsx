'use client'

import dynamic from 'next/dynamic'
import { Property } from '@/lib/api'

const PropertyMap = dynamic(() => import('./PropertyMap'), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-gray-100 dark:bg-gray-800 animate-pulse rounded-xl flex items-center justify-center text-gray-400">Cargando mapa...</div>
})

interface DynamicMapProps {
  properties: Property[]
}

export default function DynamicMap({ properties }: DynamicMapProps) {
  return <PropertyMap properties={properties} />
}
