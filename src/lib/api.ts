export interface Property {
  id: string;
  title: string;
  price: number;
  currency: string;
  description: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  features: string[];
  images: string[];
  imageIds: string[]; // Store IDs for lazy loading
  type: 'sale' | 'rent';
  propertyType: string; // Casa, Departamento, PH, etc.
  statuses: string[];
  size: number;
  bedrooms: number;
  bathrooms: number;
  url: string;
}

const BASE_URL = 'https://www.roblescasascampos.com/wp-json/wp/v2';

// Matches the structure from /wp-json/wp/v2/properties
interface WpProperty {
  id: number;
  title: { rendered: string };
  link: string;
  slug: string;
  property_meta: {
    houzez_geolocation_lat?: string[];
    houzez_geolocation_long?: string[];
    fave_property_price?: string[];
    fave_currency?: string[];
    fave_property_size?: string[];
    fave_property_bedrooms?: string[];
    fave_property_bathrooms?: string[];
    fave_property_address?: string[];
    fave_property_map_address?: string[];
    fave_property_images?: string[];
    // Add other meta fields as needed
  };
  _embedded?: {
    'wp:featuredmedia'?: Array<{ source_url: string }>;
    'wp:attachment'?: Array<{ source_url: string; id: number }>;
    'wp:term'?: Array<Array<{
      id: number;
      name: string;
      taxonomy: string;
    }>>;
  };
  excerpt?: { rendered: string };
}


export async function getProperties(): Promise<Property[]> {
  try {
    const perPage = 100;
    const initialUrl = `${BASE_URL}/properties?per_page=${perPage}&_embed=true&page=1`;
    
    // Initial fetch to get first page and total pages
    const res1 = await fetch(initialUrl, { cache: 'no-store' });
    if (!res1.ok) {
      throw new Error(`Failed to fetch properties page 1: ${res1.statusText}`);
    }
    
    const data1: WpProperty[] = await res1.json();
    const totalPagesHeader = res1.headers.get('x-wp-totalpages');
    const totalPages = totalPagesHeader ? parseInt(totalPagesHeader, 10) : 1;

    console.log(`Fetching properties: Found ${totalPages} pages.`);

    // If more pages, fetch them in batches to avoid overwhelming the server
    let allData = [...data1];
    
    if (totalPages > 1) {
      const BATCH_SIZE = 3; // Fetch 3 pages at a time
      const DELAY_MS = 500; // Wait 500ms between batches
      
      for (let page = 2; page <= totalPages; page += BATCH_SIZE) {
        const batchEnd = Math.min(page + BATCH_SIZE - 1, totalPages);
        const batchPromises = [];
        
        for (let batchPage = page; batchPage <= batchEnd; batchPage++) {
          batchPromises.push(
            fetch(`${BASE_URL}/properties?per_page=${perPage}&_embed=true&page=${batchPage}`, { cache: 'no-store' })
              .then(res => {
                if (!res.ok) throw new Error(`Failed to fetch page ${batchPage}`);
                return res.json();
              })
          );
        }
        
        console.log(`Fetching batch: pages ${page}-${batchEnd}...`);
        const batchResults = await Promise.all(batchPromises);
        batchResults.forEach((pageData: WpProperty[]) => {
          allData = allData.concat(pageData);
        });
        
        // Add delay between batches (except after the last batch)
        if (batchEnd < totalPages) {
          await new Promise(resolve => setTimeout(resolve, DELAY_MS));
        }
      }
    }

    console.log(`Total properties fetched: ${allData.length}`);

    // Map to our domain model - using Promise.all for async operations
    const properties = await Promise.all(allData.map(async (wpProp) => {
      const meta = wpProp.property_meta || {};
      
      // Price
      const priceRaw = meta.fave_property_price?.[0] || '0';
      const price = parseFloat(priceRaw) || 0;
      
      // Currency
      const currencyRaw = meta.fave_currency?.[0] || 'USD';
      
      // Size
      const sizeRaw = meta.fave_property_size?.[0] || '0';
      const size = parseFloat(sizeRaw) || 0;
      
      // Coordinates
      const latRaw = meta.houzez_geolocation_lat?.[0] || '0';
      const lngRaw = meta.houzez_geolocation_long?.[0] || '0';
      
      const lat = parseFloat(latRaw);
      const lng = parseFloat(lngRaw);
      
      // Rooms
      const bedrooms = parseInt(meta.fave_property_bedrooms?.[0] || '0', 10);
      const bathrooms = parseInt(meta.fave_property_bathrooms?.[0] || '0', 10);

      const address = meta.fave_property_map_address?.[0] || meta.fave_property_address?.[0] || '';

      // Store image IDs for potential lazy loading
      const imageIds = meta.fave_property_images || [];
      
      // For now, only use featured media to avoid API overload
      const images: string[] = [];
      if (wpProp._embedded && wpProp._embedded['wp:featuredmedia'] && wpProp._embedded['wp:featuredmedia'][0]) {
        images.push(wpProp._embedded['wp:featuredmedia'][0].source_url);
      }
      
      // Extract Features, Status, and Property Type from Embedded Terms
      const features: string[] = [];
      const statuses: string[] = [];
      let type: 'sale' | 'rent' = 'sale'; // Default
      let propertyType = ''; // Casa, Departamento, etc.

      if (wpProp._embedded && wpProp._embedded['wp:term']) {
        const terms = wpProp._embedded['wp:term'];
        // terms is an array of arrays (one per taxonomy)
        terms.forEach((termList) => {
          termList.forEach((term) => {
            if (term.taxonomy === 'property_feature') {
              features.push(term.name);
            }
            if (term.taxonomy === 'property_status') {
              statuses.push(term.name);
              const lowerName = term.name.toLowerCase();
              if (lowerName.includes('alquiler') || lowerName.includes('rent')) {
                type = 'rent';
              }
            }
            if (term.taxonomy === 'property_type' && !propertyType) {
              propertyType = term.name;
            }
          });
        });
      }

      // Check slug for 'vendido' or 'reservado'
      if (wpProp.slug) {
          if (wpProp.slug.includes('vendido') && !statuses.includes('Vendido')) {
              statuses.push('Vendido');
          }
          if (wpProp.slug.includes('reservado') && !statuses.includes('Reservado')) {
              statuses.push('Reservado');
          }
      }
      
      // Clean description
      let description = '';
      if (wpProp.excerpt && wpProp.excerpt.rendered) {
         description = wpProp.excerpt.rendered.replace(/<[^>]+>/g, '');
      }

      return {
        id: wpProp.id.toString(),
        title: wpProp.title.rendered,
        price,
        currency: currencyRaw,
        description,
        location: {
          lat: isNaN(lat) ? 0 : lat,
          lng: isNaN(lng) ? 0 : lng,
          address,
        },
        features, 
        images,
        imageIds,
        type,
        propertyType,
        statuses,
        size,
        bedrooms: isNaN(bedrooms) ? 0 : bedrooms,
        bathrooms: isNaN(bathrooms) ? 0 : bathrooms,
        url: wpProp.link
      };
    }));

    return properties;

  } catch (error) {
    console.error('Error fetching properties:', error);
    return [];
  }
}

