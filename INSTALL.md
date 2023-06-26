# Servicio de reportes - Manual de instalación para entornos de desarrollo

## 1. Requerimientos

| Nombre        | Versión   | Descripción                                            | Instalación                                    |
| ------------- | --------- | ------------------------------------------------------ | ---------------------------------------------- |
| `Wkhtmltopdf` | ^0.12.6.1 | Aplicativo nativo para generar archivos pdf.           | https://wkhtmltopdf.org/                       |
| `NodeJS`      | ^18       | Entorno de programación de JavaScript.                 | `nvm install 18` https://github.com/nvm-sh/nvm |
| `NPM`         | ^9        | Gestor de paquetes de NodeJS.                          | `npm install -g npm@9.1.1`                     |
| `PM2`         | ^5.2      | Gestor avanzado de procesos de producción para NodeJS. | `npm install -g pm2@5.2`                       |

## 2. Instalación

### Clonación del proyecto e instalación de dependencias

```bash
# Clonación del proyecto
git clone https://gitlab.agetic.gob.bo/agetic/agetic/transversales/reporteador/reporteador-backend.git

# Ingresamos dentro de la carpeta del proyecto
cd reporteador-backend

# Cambiamos a la rama develop
git checkout develop

# Instalamos dependencias
npm install
```

### Instalación de Wkhtmltopdf (Debian)

```bash
# Descargar el archivo de instalación
curl -l https://github.com/wkhtmltopdf/packaging/releases/download/0.12.6.1-2/wkhtmltox_0.12.6.1-2.bullseye_amd64.deb --output wkhtmltox_0.12.6.1-2.bullseye_amd64.deb

# Instalamos
sudo dpkg -i wkhtmltox_0.12.6.1-2.bullseye_amd64.deb

# Verificamos que haya sido instalado correctamente
wkhtmltopdf --version
```

Nota: Si se tiene otra version de linux, descargar el archivo de instalación apropiada en https://wkhtmltopdf.org/downloads.html

### Archivos de configuración.

Crear los archivos de configuración con base en los archivos `sample` y modificar los valores que sean necesarios.

```bash
# Variables de entorno globales
cp .env.sample .env

# [OPCIONAL] Para el modo producción
cp ecosystem.config.js.sample ecosystem.config.js
```

## Despliegue de la aplicación

```bash
# Ejecución en modo desarrollo
npm run dev

# Compilación del código
npm run build

# Ejecución en modo PRODUCCIÓN (con proceso activo en segundo plano)
npm run build
pm2 start ecosystem.config.js
```

## Ejecución de la aplicación con Docker (Docker Requerido)

```bash
# Construcción del contenedor
docker build --tag '<NOMBRE_CONTENEDOR>' .

# Ejecución de la aplicación
docker run -p <PUERTO_LOCAL>:3000 <NOMBRE_CONTENEDOR>

# Ejecución del contenedor en segundo plano
docker run -dp <PUERTO_LOCAL>:3000 <NOMBRE_CONTENEDOR>
```

## Variables de entorno

**Datos de despliegue**

| Variable | Valor por defecto | Descripción                                  |
| -------- | ----------------- | -------------------------------------------- |
| `PORT`   | `3000`            | Puerto en el que se levantará la aplicación. |

\*\*\* La URL de despliegue sería: `http://localhost:3000/`

**Nota.-**

- Las cadenas html deben tener los archivos como fuentes, imágenes, etc... en base64 o enlaces con el protocolo http://, https:// correctamente escritos para que no falle la generación del pdf
- Ejemplo de peticiones:

**Conversión de html a pdf**

```
Conversión de html a pdf
# POST /basa64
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
```
# POST /plantilla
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
# Este ejemplo viene por defecto para poder probar la endpoint y la estructura de archivos
```

- El tamaño de página por defecto es `Letter` (carta)
- Para ver todas las opciones disponibles, puede visitar su documentación en https://wkhtmltopdf.org/usage/wkhtmltopdf.txt
- Para usar los comandos es necesario llevarlo a la siguiente sintaxis de ejemplo: '`--footer-right`' => '`footerRight`'