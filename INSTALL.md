# Servicio de reportes - Manual de instalación para entornos de desarrollo

## 1. Requerimientos

| Nombre        | Versión   | Descripción                                            | Instalación                                    |
| ------------- | --------- | ------------------------------------------------------ | ---------------------------------------------- |
| `Wkhtmltopdf` | ^0.12.6.1 | Aplicativo nativo para generar archivos pdf.           | https://wkhtmltopdf.org/                       |
| `NodeJS`      | ^20       | Entorno de programación de JavaScript.                 | `nvm install 20` https://github.com/nvm-sh/nvm |
| `NPM`         | ^10       | Gestor de paquetes de NodeJS.                          | `npm install -g npm@10.1.1`                    |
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

## Creación de carpetas necesarias para el proyecto
Crear las siguientes carpetas dentro de los NFS's para el correcto funcionamiento de la aplicación
```bash
# Carpeta para generar html's temporales
<STORAGE_NFS_PUBLIC>/temp
```
Nota: Dar permisos de lectura y escritura a los NFS's y las carpetas creadas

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

| Variable                | Valor por defecto | Descripción                                                                                   |
| ----------------------- | ----------------- | --------------------------------------------------------------------------------------------- |
| `PORT`                  | `3000`            | Puerto en el que se levantará la aplicación.                                                  |
| `STORAGE_NFS_TEMPLATES` | `templates`       | Directorio de plantillas ejs.                                                                 |
| `STORAGE_NFS_PUBLIC`    | `public`          | Directorio público donde se obtendrán los recursos para las plantillas(js, css, img, etc...). |
| `STORAGE_NFS_TEMP`      | `temp`            | Directorio de archivos temporales para la generación de base64                                |

\*\*\* La URL de despliegue sería: `http://localhost:3000/`
