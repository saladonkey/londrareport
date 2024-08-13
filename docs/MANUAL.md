# Servicio de reportes - Manual de uso

## Uso de recursos externos(imágenes, js, css, etc)

Para usar recursos externos como scripts javascript que ayudan en la visualización de QR's, Chart's, etc... o imágenes en diferentes formatos o estilos personalizados para los diferentes documentos usar el directorio `/public` y hacer referencia desde los documentos html(ejs) para que se carguen y ejecuten en la página

## Endpoints disponibles

**Conversión de html a pdf**

- Url: /base64
- Método: POST

```
# Formato:
{
  "html": "<HTML>",
  "opciones": {
    <OPCIONES>
  }
}
# HTML: Cadena Html  que se convertirá en pdf
# OPCIONES: Opciones de wkhtmltopdf
```

```
# Ejemplo:
{
  "html": "<h1>Hola mundo</h1>",
  "opciones": {
    "footerRight": "Página [page]/[toPage]",
    "pageSize": "A4"
  }
}

```

**Uso de plantillas personalizadas (EJS)**

- Url: /plantilla
- Método: POST

```
# Formato:
{
  "plantilla": "<NOMBRE_PLANTILLA>",
  "header": { // Opcional, buscará el archivo header.ejs de la plantilla, si no existe no lo renderizará en el pdf
    <DATOS_HEADER>
  }
  "datos": {
    <DATOS_PLANTILLA>
  },
  "footer": { // Opcional, buscará el archivo footer.ejs de la plantilla, si no existe no lo renderizará en el pdf
    <DATOS_FOOTER>
  }
  "opciones": {
    <OPCIONES>
  }
}
# NOMBRE_PLANTILLA: Nombre de la plantilla ubicada en la carpeta templates
# DATOS_PLANTILLA: Datos que se renderizarán en los archivos index.ejs, footer.ejs, header.ejs
# OPCIONES: Opciones de wkhtmltopdf
```

- El nombre de la plantilla es el nombre de la carpeta ubicada en la carpeta templates, ejemplo: `templates/NOMBRE_PLANTILLA`
- Los archivos header.ejs y footer.ejs son opcionales, solo se renderizará esos archivos si existen

```
# Ejemplo:
{
  "plantilla": "ejemplo",
  "header": {
      "header": "Variable renderizada en el header con ejs"
  },
  "datos": {
      "example": "Plantilla 1"
  },
  "footer": {
      "footer": "Variable renderizada en el footer con ejs"
  },
  "opciones": {
    "pageSize": "A4"
  }
}
# Este ejemplo viene por defecto para poder probar la endpoint y la estructura de archivos de la plantilla
```

- El tamaño de página por defecto es `Letter` (carta)
- Para ver todas las opciones disponibles, puede visitar su documentación en https://wkhtmltopdf.org/usage/wkhtmltopdf.txt
- Para usar los comandos es necesario llevarlo a la siguiente sintaxis de ejemplo: '`--footer-right`' => '`footerRight`'

**Nota.-**

- Las cadenas html deben tener los archivos como fuentes, imágenes, etc... en base64 o enlaces con el protocolo http://, https:// correctamente escritos para que no falle la generación del pdf

**Uso de plantillas personalizadas multiples (EJS)**

- Url: /multiplantilla
- Método: POST

```
# Formato:
{
  "plantillas": "<ARRAY_PLANTILLAS>"
}
# ARRAY_PLANTILLAS: Es el array de plantillas que deben estar en el formato de petición del anterior apartado de plantillas personalizadas EJS
```

```
# Ejemplo:
{
  "plantillas": [
    {
      "plantilla": "ejemplo",
      "header": {
          "header": "Variable renderizada en el header con ejs"
      },
      "datos": {
          "example": "Plantilla 1"
      },
      "footer": {
          "footer": "Variable renderizada en el footer con ejs"
      },
      "opciones": {
        "pageSize": "A4"
      }
    },
    {
      "plantilla": "ejemplo",
      "header": {
          "header": "Variable renderizada en el header con ejs"
      },
      "datos": {
          "example": "Plantilla 2"
      },
      "footer": {
          "footer": "Variable renderizada en el footer con ejs"
      },
      "opciones": {
        "pageSize": "A4"
      }
    },
    {
      "plantilla": "ejemplo",
      "header": {
          "header": "Variable renderizada en el header con ejs"
      },
      "datos": {
          "example": "Plantilla 2"
      },
      "footer": {
          "footer": "Variable renderizada en el footer con ejs"
      },
      "opciones": {
        "pageSize": "A4"
      }
    }
  ]
}
# Este ejemplo viene por defecto para poder probar la endpoint y la estructura de archivos de la plantilla
```
- Todas las configuraciones y opciones del anterior apartado de plantilla personalizada con EJS se encuentran disponibles para cada objeto del array

**Uso de marcas de agua**

Las marcas de agua estan disponibles en las endpoints
- /plantilla
- /multiplantilla

Se debe enviar como parámetro "wkWaterMark" dentro de la petición
```
# Ejemplo:
{
  "plantilla": "ejemplo",
  "header": {
      "header": "Variable renderizada en el header con ejs"
  },
  "datos": {
      "example": "Plantilla 1"
  },
  "footer": {
      "footer": "Variable renderizada en el footer con ejs"
  },
  "wkWaterMark": {
    "x": 130, // Posición en el eje x (opcional, valor por defecto 130)
    "y": 170, // Posición en el eje y (opcional, valor por defecto 170)
    "size": 90, // Tamaño de la fuente (opcional, valor por defecto 90)
    "text": "PRELIMINAR", // Texto de la marca de agua (obligatorio, sin valor por defecto)
    "opacity": 0.5 // Opacidad de la marca de agua de 0 a 1 (opcional, valor por defecto 1)
  },
  "opciones": {
    "pageSize": "Letter"
  }
}
```
Si se requiere una personalización más compleja se puede modificar los parámetros del en el documento `/utils/index.ts` en la función `waterMarkFile`

**Uso de recursos públicos dentro de las plantilas**

Para crear una plantilla con recursos públicos se debe realizar lo siguiente:
- Crear el directorio con el nombre de la plantilla en el NFS de plantillas `STORAGE_NFS_TEMPLATES`
- Crear el directorio con el nombre de la plantilla en el NFS de recursos públicos `STORAGE_NFS_PUBLIC` y crear/copiar dentro del directorio creado los recursos js, css, img, etc... que se requieran renderizar/ejecutar dentro de las plantillas
- Para invocar un recurso público dentro de las plantillas usar la variable ejs `<%= plantilla %>` (ejemplo: `<img src="<%= plantilla %>/img/ejemplo.jpg" alt="" width="400px" />`)

Nota: Los nombres de las plantillas deben tener el mismo nombre en los NFS's para que la aplicación pueda leerlos de forma correcta

Para plasmar con un ejemplo el uso de recursos públicos y ejecución de javascript dentro de las plantillas revisar la pĺantilla `ejemplo`