# Plataforma de Gestión de Contenidos - Manual de instalación para docker y k8s

## Docker
## 1. Requerimientos

| Nombre       | Versión | Descripción                                            | Instalación                                      |
|--------------|---------|--------------------------------------------------------|--------------------------------------------------|
| `Docker` | ^23.0.4     | https://docs.docker.com/engine/install/debian/ |

## 2. Instalación

### 2.1 Clonación del proyecto e instalación de dependencias

```bash
# Clonación del proyecto
git clone git@gitlab.agetic.gob.bo:agetic/agetic/transversales/reporteador/reporteador-backend.git

# Ingresamos dentro de la carpeta del proyecto
cd reporteador-backend

# Cambiamos a la rama develop
git checkout master

export CI_COMMIT_SHORT_SHA=<SHA>
export CI_COMMIT_MESSAGE=<MESSAGE>
export CI_COMMIT_REF_NAME=<NAME>
# Instalamos dependencias
docker build -t reporteador-backend:<VERSION> .
```
Nota.- Reemplazar la versión del aplicativo en *\<VERSION\>*
<SHA> : Sha del commit.
<MESSAGE> : Mensaje del commit.
<NAME>: título del commit.

### 2.2 Archivos de configuración.

Crear los archivos de configuración con base en los archivos `sample` y modificar los valores que sean necesarios.

Los valores se encuentran descritos en: [INSTALL.md](./INSTALL.md)

```bash
cp .env.sample .env
```

## 3 Creación y configuración de la Base de Datos

Esta aplicación no utiliza base de datos.

## 4 Despliegue de la aplicación

Antes del despliegue de la aplicación configurar el archivo .env según se muestre en [INSTALL.md](./INSTALL.md)

En el siguiente comando se montará el archivo .env en el contenedor

**Nota.-** Se debe poner la ruta absoluta del archivo .env en este caso la ruta es */opt/agetic/obras/reporteador-backend/.env*

```bash
docker run -p 3000:3000 --name reporteador-backend -v /opt/agetic/obras/reporteador-backend/.env:/home/node/app/.env reporteador-backend:<VERSION>
```

Notar que el puerto expuesto es el **3000**, si realizan el cambio de puerto segun la variable de entorno se debe realizar el cambio.

## Recomendaciones

```bash
docker update --restart unless-stopped reporteador-backend

sudo systemctl enable docker.service
```

## Kubernetes

### 1 Requisitos
- Cluster de kubernetes
- Registry

**Nota:** Al publicar las imágenes en el registry poner como tag la versión de los manifiestos.

### 2 Manifiestos

Los manifiestos del proyecto se encuentran en la siguiente ruta: 

```
scripts/k8s/deployment.yaml
scripts/k8s/service.yaml
```
**Nota**
Dentro de los manifiestos "deployment" actualizar las secciones y tomar en cuenta los detalles:
- Donde se especifica la imagen y la version del contenedor.  
```
66    image: 'hub.upat.agetic.gob.bo/reporteador/reporteador-backend:4f6685b9'
```
- Las credenciales de acceso al registry
```
58    - name: reporteador-backend-testing-harbor
```
- El manifiesto actual utiliza vault para el almacenamiento de secretos estos puede verlos.
```
22    vault.hashicorp.com/agent-inject: "true"
``` 


### 3 Aplicación  de los manifiestos
```
kubectl apply -f deployment.yaml -n <NAMESPACE>
```
Donde: 
<NAMESPACE> = Es el espacio de trabajo utilizado para la aplicación.
