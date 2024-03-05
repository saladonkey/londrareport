import express, { Express, Request, Response } from "express";
import dotenv from "dotenv";
import wkhtmltopdf from "wkhtmltopdf";
import { v4 as uuidv4 } from "uuid";
import { readFileSync, unlink } from "fs";
import { convertParamsToQuery, existFile, readHtml } from "./utils";
import { render } from "ejs";

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "25mb" }));
app.use(express.static("public"));

app.get("/", (req: Request, res: Response) => {
  res.send("Servicio funcionando correctamente");
});

/**
 * Método para convertir html en pdf
 * Nota: Verificar que los enlaces del documento html estén correctamente escritos para que el paquete wkhtmltopdf no falle
 */
app.post("/base64", (req: Request, res: Response) => {
  try {
    let cuerpo: any = req.body;
    if (!cuerpo.opciones) {
      cuerpo.opciones = {};
    }
    // Creamos el archivo en el directorio
    const rutaArchivo = `temp/${uuidv4()}.pdf`;
    cuerpo.opciones.output = rutaArchivo;
    if (!cuerpo.opciones.pageSize) {
      cuerpo.opciones.pageSize = "Letter";
    }

    // Sección para cargar sus propiedades por defecto en cuerpo.opciones.propiedad, ejemplo:
    // cuerpo.opciones.<OPCION> = <VALOR>
    // Creación y conversión a base64 del archivo pdf
    let base64 = "";
    new Promise((resolve, reject) => {
      wkhtmltopdf(cuerpo.html, cuerpo.opciones, (error) => {
        if (error) {
          reject(error);
        }
        // Leemos el archivo y lo devolvemos en base64
        base64 = readFileSync(rutaArchivo, { encoding: "base64" });
        // Borramos el archivo generado
        unlink(rutaArchivo, (error) => {
          reject(error);
        });
        // Enviamos la respuesta con el archivo pdf en base64
        resolve(
          res.json({
            finalizado: true,
            mensaje: "El documento fúe generado exitosamente",
            base64,
          })
        );
      });
    });
  } catch (e) {
    console.log(e);
    throw res.status(500).json({
      finalizado: false,
      mensaje: "Ocurrió un error al generar el documento pdf",
      error: e,
    });
  }
});

/**
 * Método para usar plantillas dentro del proyecto
 * Carga una plantilla de la carpeta templates para devolverla en pdf base64
 */
app.post("/plantilla", (req: Request, res: Response) => {
  try {
    if (!req.body.plantilla) {
      throw res.status(412).json({
        finalizado: false,
        mensaje: "El campo plantilla es requerido",
      });
    }
    let cuerpo: any = req.body;
    if (!cuerpo.opciones) {
      cuerpo.opciones = {};
    }
    // Añadimos el puerto de la aplicación para lectura de archivos públicos del servidor
    cuerpo.datos.port = process.env.PORT || 3000
    // Creamos el archivo en el directorio
    const rutaArchivo = `temp/${uuidv4()}.pdf`;
    cuerpo.opciones.output = rutaArchivo;
    if (!cuerpo.opciones.pageSize) {
      cuerpo.opciones.pageSize = "Letter";
    }

    // Sección para cargar sus propiedades por defecto en cuerpo.opciones.propiedad, ejemplo:
    // cuerpo.opciones.<OPTION> = OPTION;

    // Creación y conversión a base64 del archivo pdf
    if (existFile(`templates/${req.body.plantilla}/footer.ejs`)) {
      cuerpo.opciones.footerHtml = `http://localhost:${
        process.env.PORT || 3000
      }/html?seccion=footer&plantilla=${cuerpo.plantilla}${convertParamsToQuery(
        cuerpo.datos
      )}`;
    }
    if (existFile(`templates/${req.body.plantilla}/header.ejs`)) {
      cuerpo.opciones.headerHtml = `http://localhost:${
        process.env.PORT || 3000
      }/html?seccion=header&plantilla=${cuerpo.plantilla}${convertParamsToQuery(
        cuerpo.datos
      )}`;
    }
    const htmlEJS = render(
      readHtml(`templates/${req.body.plantilla}/index.ejs`),
      cuerpo.datos
    );
    let base64 = "";
    new Promise((resolve, reject) => {
      wkhtmltopdf(htmlEJS, cuerpo.opciones, (error) => {
        if (error) {
          reject(error);
        }
        // Leemos el archivo y lo devolvemos en base64
        base64 = readFileSync(rutaArchivo, { encoding: "base64" });
        // Borramos el archivo generado
        unlink(rutaArchivo, (error) => {
          reject(error);
        });
        // Enviamos la respuesta con el archivo pdf en base64
        resolve(
          res.json({
            finalizado: true,
            mensaje: "El documento fúe generado exitosamente",
            base64,
          })
        );
      });
    });
  } catch (e) {
    console.log(e);
    throw res.status(500).json({
      finalizado: false,
      mensaje: "Ocurrió un error al generar el documento pdf",
      error: e,
    });
  }
});

/**
 * Método para usar plantillas parcialmente
 * Convierte el html en pdf y toma el header y/o footer de las plantillas
 */
app.post("/parcial", (req: Request, res: Response) => {
  try {
    if (!req.body.plantilla) {
      throw res.status(412).json({
        finalizado: false,
        mensaje: "El campo plantilla es requerido",
      });
    }
    if (!req.body.html) {
      throw res.status(412).json({
        finalizado: false,
        mensaje: "El campo html es requerido",
      });
    }
    let cuerpo: any = req.body;
    if (!cuerpo.opciones) {
      cuerpo.opciones = {};
    }
    // Creamos el archivo en el directorio
    const rutaArchivo = `temp/${uuidv4()}.pdf`;
    cuerpo.opciones.output = rutaArchivo;
    if (!cuerpo.opciones.pageSize) {
      cuerpo.opciones.pageSize = "Letter";
    }

    // Creación y conversión a base64 del archivo pdf
    if (existFile(`templates/${req.body.plantilla}/footer.ejs`)) {
      cuerpo.opciones.footerHtml = `http://localhost:${
        process.env.PORT || 3000
      }/html?seccion=footer&plantilla=${cuerpo.plantilla}${convertParamsToQuery(
        cuerpo.datos
      )}`;
    }
    if (existFile(`templates/${req.body.plantilla}/header.ejs`)) {
      cuerpo.opciones.headerHtml = `http://localhost:${
        process.env.PORT || 3000
      }/html?seccion=header&plantilla=${cuerpo.plantilla}${convertParamsToQuery(
        cuerpo.datos
      )}`;
    }
    let base64 = "";
    new Promise((resolve, reject) => {
      wkhtmltopdf(cuerpo.html, cuerpo.opciones, (error) => {
        if (error) {
          reject(error);
        }
        // Leemos el archivo y lo devolvemos en base64
        base64 = readFileSync(rutaArchivo, { encoding: "base64" });
        // Borramos el archivo generado
        unlink(rutaArchivo, (error) => {
          reject(error);
        });
        // Enviamos la respuesta con el archivo pdf en base64
        resolve(
          res.json({
            finalizado: true,
            mensaje: "El documento fúe generado exitosamente",
            base64,
          })
        );
      });
    });
  } catch (e) {
    console.log(e);
    throw res.status(500).json({
      finalizado: false,
      mensaje: "Ocurrió un error al generar el documento pdf",
      error: e,
    });
  }
});

app.get("/html", (req: Request, res: Response) => {
  const query = req.query;
  const htmlEJS = render(
    readHtml(`templates/${query.plantilla}/${query.seccion}.ejs`),
    query
  );
  res.send(htmlEJS);
});

app.listen(port, () => {
  console.log(
    `⚡️[server]: El servicio esta corriendo en http://localhost:${port}`
  );
});
