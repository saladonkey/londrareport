# Servicio de reportes - Manual de uso

## Enpoints disponibles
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

```bash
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
  "datos": {
    <DATOS_PLANTILLA>
  },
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
  "datos": {
    "example": "Variable renderizada con ejs",
    "footer": "Variable renderizada en el footer con ejs",
    "header": "Variable renderizada en el header con ejs"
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