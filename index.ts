import express, { Express, Request, Response } from "express";
import dotenv from "dotenv";
import wkhtmltopdf from "wkhtmltopdf";
import { v4 as uuidv4 } from "uuid";
import { readFileSync, unlink } from "fs";

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "25mb" }));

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
    cuerpo.opciones.footerHtml =
      "components/notificacion-ciudadania/footer.html";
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

app.listen(port, () => {
  console.log(
    `⚡️[server]: El servicio esta corriendo en http://localhost:${port}`
  );
});
