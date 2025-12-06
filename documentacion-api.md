# **Documentación API Inmobiliaria (Robles Casas & Campos)**

Esta documentación describe el proceso para extraer la información detallada de las propiedades en venta desde la API REST de WordPress.


## **1. Flujo de Extracción de Datos**

El flujo de trabajo óptimo para extraer la información completa es el siguiente:

## **2. Endpoint de Colección (Listado y Detalles)**

Este endpoint permite listar las propiedades directamente, incluyendo sus metadatos en la respuesta si es la configuración por defecto, o permitiendo iterar.

### **URL del Endpoint**

GET /wp-json/wp/v2/properties

### **Parámetros Requeridos**

| Parámetro | Tipo | Valor Sugerido | Descripción |
| :---- | :---- | :---- | :---- |
| per_page | integer | 100 | Máximo de elementos a devolver por página. |
| page | integer | 1, 2, ... | Paginación. |

### **Ejemplo de Consulta**

[https://www.roblescasascampos.com/wp-json/wp/v2/properties?per_page=100](https://www.roblescasascampos.com/wp-json/wp/v2/properties?per_page=100)

### **Respuesta Típica**

La respuesta es un array de objetos "property" completos.

```json
[
  {
    "id": 763689,
    "title": { "rendered": "Chalet en..." },
    "link": "https://...",
    "property_meta": {
        "fave_property_price": ["440000"],
        "fave_currency": ["USD"],
        "houzez_geolocation_lat": ["-38.0737879"],
        "houzez_geolocation_long": ["-57.5781059"],
        "fave_property_size": ["280.00"],
        "fave_property_bedrooms": ["4"],
        "fave_property_bathrooms": ["3"],
        "fave_property_map_address": ["Arenas del Sur"]
    }
  }
]
```



### **Claves de Metadatos (Campos de Interés)**

El modelo LLM de *vibe coding* debe enfocarse en extraer y estandarizar los siguientes campos del objeto meta:

| Campo de la API (meta) | Descripción | Dato a Estandarizar |
| :---- | :---- | :---- |
| fave_property_price | Precio de la propiedad (numérico en string). | string/float |
| fave_currency | Moneda (ej: USD). | string |
| houzez_geolocation_lat | Coordenada de latitud. | float |
| houzez_geolocation_long | Coordenada de longitud. | float |
| fave_property_size | Tamaño del inmueble. | string/float |
| fave_property_bedrooms | Número de dormitorios/ambientes. | integer |
| fave_property_bathrooms | Número de baños. | integer |
| fave_property_map_address | Dirección formateada. | string |

**Nota:** Es crucial que las coordenadas se conviertan a float (punto flotante) para ser utilizables en el mapa o en análisis geoespaciales.