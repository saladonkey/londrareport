import express, { Express, Request, Response } from "express";
import dotenv from "dotenv";
import wkhtmltopdf from "wkhtmltopdf";
import { v4 as uuidv4 } from "uuid";
import { readFileSync, unlink, unlinkSync, writeFileSync } from "fs";
import {
  createDocumentWk,
  existFile,
  generateEjsToHtml,
  readHtml,
  waterMarkFile,
} from "./utils";
import { render } from "ejs";
import { PDFDocument } from "pdf-lib";
import { constantes } from "./utils/constants";

dotenv.config();

const app: Express = express();

app.use(express.json({ limit: "50mb" }));
app.use(express.static(constantes.public));

const SERVER = `http://localhost:${constantes.port}`;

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
    const rutaArchivo = `${constantes.temp}/${uuidv4()}.pdf`;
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
    return res.status(500).json({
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
app.post("/plantilla", async (req: Request, res: Response) => {
  try {
    if (!req.body.plantilla) {
      return res.status(412).json({
        finalizado: false,
        mensaje: "El campo plantilla es requerido",
      });
    }
    let cuerpo: any = req.body;
    if (!cuerpo.opciones) {
      cuerpo.opciones = {};
    }
    // Añadimos el puerto de la aplicación para lectura de archivos públicos del servidor
    cuerpo.datos.port = constantes.port;
    // Añadimos el nombre de la plantilla para lectura de archivos públicos del servidor
    cuerpo.datos.plantilla = `${SERVER}/${cuerpo.plantilla}`;
    // Creamos el archivo en el directorio
    const rutaArchivo = `${constantes.temp}/${uuidv4()}.pdf`;
    cuerpo.opciones.output = rutaArchivo;
    if (!cuerpo.opciones.pageSize) {
      cuerpo.opciones.pageSize = "Letter";
    }

    const temporales: string[] = [];

    // Sección para cargar sus propiedades por defecto en cuerpo.opciones.propiedad, ejemplo:
    // cuerpo.opciones.<OPTION> = OPTION;

    // Creación y conversión a base64 del archivo pdf
    if (cuerpo.header) {
      if (existFile(`${constantes.templates}/${cuerpo.plantilla}/header.ejs`)) {
        const resHeader = generateEjsToHtml(
          cuerpo.header,
          cuerpo.plantilla,
          "header"
        );
        cuerpo.opciones.headerHtml = resHeader.path;
        temporales.push(resHeader.file);
      } else {
        throw `No existe un header.ejs para la plantilla ${cuerpo.plantilla}`;
        // console.log(
        //   `No existe un header.ejs para la plantilla ${cuerpo.plantilla}`
        // );
      }
    }

    if (cuerpo.footer) {
      if (existFile(`${constantes.templates}/${cuerpo.plantilla}/footer.ejs`)) {
        const resFooter = generateEjsToHtml(
          cuerpo.footer,
          cuerpo.plantilla,
          "footer"
        );
        cuerpo.opciones.footerHtml = resFooter.path;
        temporales.push(resFooter.file);
      } else {
        throw `No existe un footer.ejs para la plantilla ${cuerpo.plantilla}`;
        // console.log(
        //   `No existe un footer.ejs para la plantilla ${cuerpo.plantilla}`
        // );
      }
    }
    const htmlEJS = render(
      readHtml(`${constantes.templates}/${req.body.plantilla}/index.ejs`),
      cuerpo.datos
    );
    await createDocumentWk(htmlEJS, cuerpo.opciones);
    let base64 = "";
    if (cuerpo.wkWaterMark) {
      base64 = await waterMarkFile(rutaArchivo, cuerpo.wkWaterMark);
    } else {
      base64 = readFileSync(rutaArchivo, { encoding: "base64" });
    }
    unlinkSync(rutaArchivo);
    temporales.map((item) => unlinkSync(`${constantes.public}/temp/${item}`));
    return res.json({
      finalizado: true,
      mensaje: "El documento fúe generado exitosamente",
      base64,
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      finalizado: false,
      mensaje: "Ocurrió un error al generar el documento pdf",
      error: e,
    });
  }
});

/**
 * Método auxiliar para recuperación de piezas del documento generado
 */
app.get("/html", (req: Request, res: Response) => {
  const query = req.query;
  const htmlEJS = render(
    readHtml(`${constantes.templates}/${query.plantilla}/${query.seccion}.ejs`),
    query
  );
  res.send(htmlEJS);
});

/**
 * Método para usar plantillas multiples dentro del proyecto
 * Carga una plantilla o varias plantillas de la carpeta templates para devolverla en pdf base64
 */
app.post("/multiplantilla", async (req: Request, res: Response) => {
  try {
    if (!req.body.plantillas) {
      return res.status(412).json({
        finalizado: false,
        mensaje: "El campo plantillas es requerido",
      });
    }
    if (req.body.plantillas.length === 0) {
      return res.status(412).json({
        finalizado: false,
        mensaje: "El campo plantillas contener al menos una plantilla",
      });
    }
    const documentosPdf: string[] = [];
    const temporales: string[] = [];
    let rutaArchivoMergeado = "";
    for (const plantilla of req.body.plantillas) {
      let cuerpo: any = plantilla;
      if (!cuerpo.opciones) {
        cuerpo.opciones = {};
      }
      // Añadimos el puerto de la aplicación para lectura de archivos públicos del servidor
      cuerpo.datos.port = constantes.port;
      // Añadimos el nombre de la plantilla para lectura de archivos públicos del servidor
      cuerpo.datos.plantilla = `${SERVER}/${cuerpo.plantilla}`;
      // Creamos el archivo en el directorio
      const rutaArchivo = `${constantes.temp}/${uuidv4()}.pdf`;
      documentosPdf.push(rutaArchivo);
      cuerpo.opciones.output = rutaArchivo;
      if (!cuerpo.opciones.pageSize) {
        cuerpo.opciones.pageSize = "Letter";
      }

      // Sección para cargar sus propiedades por defecto en cuerpo.opciones.propiedad, ejemplo:
      // cuerpo.opciones.<OPTION> = OPTION;

      // Creación y conversión a base64 del archivo pdf
      if (cuerpo.header) {
        if (
          existFile(`${constantes.templates}/${cuerpo.plantilla}/header.ejs`)
        ) {
          const resHeader = generateEjsToHtml(
            cuerpo.header,
            cuerpo.plantilla,
            "header"
          );
          cuerpo.opciones.headerHtml = resHeader.path;
          temporales.push(resHeader.file);
        } else {
          throw `No existe un header.ejs para la plantilla ${cuerpo.plantilla}`;
          // console.log(
          //   `No existe un header.ejs para la plantilla ${cuerpo.plantilla}`
          // );
        }
      }

      if (cuerpo.footer) {
        if (
          existFile(`${constantes.templates}/${cuerpo.plantilla}/footer.ejs`)
        ) {
          const resFooter = generateEjsToHtml(
            cuerpo.footer,
            cuerpo.plantilla,
            "footer"
          );
          cuerpo.opciones.footerHtml = resFooter.path;
          temporales.push(resFooter.file);
        } else {
          throw `No existe un footer.ejs para la plantilla ${cuerpo.plantilla}`;
          // console.log(
          //   `No existe un footer.ejs para la plantilla ${cuerpo.plantilla}`
          // );
        }
      }
      const htmlEJS = render(
        readHtml(`${constantes.templates}/${cuerpo.plantilla}/index.ejs`),
        cuerpo.datos
      );
      await createDocumentWk(htmlEJS, cuerpo.opciones);
      if (cuerpo.wkWaterMark) {
        const base64 = await waterMarkFile(rutaArchivo, cuerpo.wkWaterMark);
        writeFileSync(rutaArchivo, base64, "base64");
      }
    }
    for (let i = 0; i < documentosPdf.length - 1; i++) {
      const mergedPdf = await PDFDocument.create();
      const pdfA = await PDFDocument.load(
        readFileSync(
          rutaArchivoMergeado === "" ? documentosPdf[i] : rutaArchivoMergeado
        )
      );
      const pdfB = await PDFDocument.load(readFileSync(documentosPdf[i + 1]));
      if (rutaArchivoMergeado === "") {
        rutaArchivoMergeado = `${constantes.temp}/${uuidv4()}.pdf`;
      }
      const copiedPagesA = await mergedPdf.copyPages(
        pdfA,
        pdfA.getPageIndices()
      );
      copiedPagesA.forEach((page) => mergedPdf.addPage(page));

      const copiedPagesB = await mergedPdf.copyPages(
        pdfB,
        pdfB.getPageIndices()
      );
      copiedPagesB.forEach((page) => mergedPdf.addPage(page));

      const mergedPdfFile = await mergedPdf.saveAsBase64();
      writeFileSync(rutaArchivoMergeado, mergedPdfFile, "base64");
    }
    let base64 = "";
    base64 = readFileSync(rutaArchivoMergeado, { encoding: "base64" });
    unlinkSync(rutaArchivoMergeado);
    temporales.map((elem) => unlinkSync(`${constantes.public}/temp/${elem}`));
    documentosPdf.map((temp) => unlinkSync(temp));
    return res.json({
      finalizado: true,
      mensaje: "El documento fúe generado exitosamente",
      base64,
    });
  } catch (e) {
    console.log(e);
    return res.status(500).json({
      finalizado: false,
      mensaje: "Ocurrió un error al generar el documento pdf",
      error: e,
    });
  }
});

app.listen(constantes.port, () => {
  console.log(
    `⚡️[server]: El servicio esta corriendo en el puerto ${constantes.port}`
  );
});
