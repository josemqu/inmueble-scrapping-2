'use client'

import { Property } from '@/lib/api'
import { useState, useEffect } from 'react'

interface PropertyModalProps {
  property: Property | null
  onClose: () => void
}

export default function PropertyModal({ property, onClose }: PropertyModalProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [galleryImages, setGalleryImages] = useState<string[]>([])
  const [isLoadingImages, setIsLoadingImages] = useState(false)

  // Load gallery images when property changes
  useEffect(() => {
    setCurrentImageIndex(0)
    setGalleryImages([])
    
    if (!property) return

    // Start with the featured image
    const initialImages = [...property.images]
    setGalleryImages(initialImages)

    // If there are image IDs, load them
    if (property.imageIds && property.imageIds.length > 0) {
      setIsLoadingImages(true)
      
      // Load images sequentially to avoid API overload (limit to first 10)
      const loadImages = async () => {
        const imagesToLoad = property.imageIds.slice(0, 10)
        const loadedUrls: string[] = [...initialImages]
        
        for (const id of imagesToLoad) {
          try {
            const res = await fetch(`https://www.roblescasascampos.com/wp-json/wp/v2/media/${id}`)
            if (res.ok) {
              const data = await res.json()
              if (data.source_url && !loadedUrls.includes(data.source_url)) {
                loadedUrls.push(data.source_url)
                setGalleryImages([...loadedUrls])
              }
            }
          } catch (err) {
            console.error(`Failed to load image ${id}:`, err)
          }
          // Small delay between requests to be nice to the server
          await new Promise(resolve => setTimeout(resolve, 100))
        }
        
        setIsLoadingImages(false)
      }
      
      loadImages()
    }
  }, [property])

  if (!property) return null

  const nextImage = () => {
    if (galleryImages.length > 0) {
      setCurrentImageIndex((prev) => {
        const newIndex = (prev + 1) % galleryImages.length
        return newIndex
      })
    }
  }

  const prevImage = () => {
    if (galleryImages.length > 0) {
      setCurrentImageIndex((prev) => {
        const newIndex = (prev - 1 + galleryImages.length) % galleryImages.length
        return newIndex
      })
    }
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div 
        className="relative bg-slate-900 rounded-2xl shadow-2xl max-w-5xl w-full mx-4 max-h-[90vh] overflow-hidden border border-slate-700 animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-slate-800/90 hover:bg-slate-700 text-white rounded-full p-2 transition-colors backdrop-blur-sm border border-slate-600"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div className="overflow-y-auto max-h-[90vh] scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-slate-700">
          {/* Image Gallery */}
          <div className="relative h-96 bg-slate-800">
            {galleryImages.length > 0 ? (
              <>
                <img
                  src={galleryImages[currentImageIndex]}
                  alt={property.title}
                  className="w-full h-full object-cover"
                />
                
                {/* Previous Button - Always visible for debugging */}
                <button
                  onClick={prevImage}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black/90 text-white rounded-full p-4 transition-all backdrop-blur-sm border-2 border-white/30 hover:scale-110 shadow-xl z-20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6"></polyline>
                  </svg>
                </button>

                {/* Next Button - Always visible for debugging */}
                <button
                  onClick={nextImage}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/70 hover:bg-black/90 text-white rounded-full p-4 transition-all backdrop-blur-sm border-2 border-white/30 hover:scale-110 shadow-xl z-20"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6"></polyline>
                  </svg>
                </button>

                {/* Image Counter - Always visible */}
                <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-bold border-2 border-white/30 shadow-xl">
                  {currentImageIndex + 1} / {galleryImages.length}
                  {isLoadingImages && <span className="ml-2 text-emerald-400">⟳</span>}
                </div>

                {/* Loading indicator */}
                {isLoadingImages && (
                  <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-lg text-white text-xs font-medium border border-white/30 flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Cargando galería...
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">
                <span>Sin imágenes disponibles</span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <h2 className="text-2xl font-bold text-white leading-tight">{property.title}</h2>
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold uppercase tracking-wider rounded-full border border-emerald-500/20 whitespace-nowrap">
                  {property.type === 'rent' ? 'Alquiler' : 'Venta'}
                </span>
              </div>
              
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-emerald-400">
                  {property.currency} {property.price.toLocaleString()}
                </span>
              </div>

              {property.location.address && (
                <p className="text-slate-400 mt-2 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  {property.location.address}
                </p>
              )}
            </div>

            {/* Property Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-800/50 rounded-xl border border-slate-700">
              <div className="flex flex-col items-center gap-2 p-3 bg-slate-800 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                </svg>
                <span className="text-xs text-slate-500 uppercase tracking-wider">Superficie</span>
                <span className="text-lg font-bold text-white">{property.size > 0 ? `${property.size} m²` : '-'}</span>
              </div>

              <div className="flex flex-col items-center gap-2 p-3 bg-slate-800 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
                </svg>
                <span className="text-xs text-slate-500 uppercase tracking-wider">Dormitorios</span>
                <span className="text-lg font-bold text-white">{property.bedrooms > 0 ? property.bedrooms : '-'}</span>
              </div>

              <div className="flex flex-col items-center gap-2 p-3 bg-slate-800 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
                  <path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1 0l-1 1a1.5 1.5 0 0 0 0 1L7 9"></path>
                  <path d="m15 5-4 4"></path>
                  <path d="m5 15 4-4"></path>
                  <path d="M9 18h.01"></path>
                  <path d="M15 18h.01"></path>
                  <path d="M18 9h.01"></path>
                  <path d="M18 15h.01"></path>
                  <path d="M21 12h-6"></path>
                  <path d="M12 21v-6"></path>
                </svg>
                <span className="text-xs text-slate-500 uppercase tracking-wider">Baños</span>
                <span className="text-lg font-bold text-white">{property.bathrooms > 0 ? property.bathrooms : '-'}</span>
              </div>

              <div className="flex flex-col items-center gap-2 p-3 bg-slate-800 rounded-lg">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                <span className="text-xs text-slate-500 uppercase tracking-wider">Tipo</span>
                <span className="text-lg font-bold text-white">{property.type === 'rent' ? 'Alquiler' : 'Venta'}</span>
              </div>
            </div>

            {/* Description */}
            {property.description && (
              <div>
                <h3 className="text-lg font-bold text-white mb-3">Descripción</h3>
                <p className="text-slate-300 leading-relaxed">{property.description}</p>
              </div>
            )}

            {/* Features */}
            {property.features.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-white mb-3">Características</h3>
                <div className="flex flex-wrap gap-2">
                  {property.features.map((feature, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-slate-800 text-slate-300 text-sm rounded-lg border border-slate-700"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Button */}
            <div className="pt-4 border-t border-slate-700">
              <a
                href={property.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full text-center py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-all shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30"
              >
                Ver en sitio web
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
