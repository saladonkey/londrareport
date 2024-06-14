import { existsSync, readFileSync, writeFileSync } from "fs";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import wkhtmltopdf from "wkhtmltopdf";
import { v4 as uuidv4 } from "uuid";
import { render, renderFile } from "ejs";
import { config } from "dotenv";
config();

export function readHtml(path: string) {
  const rutaProyecto = process.cwd();
  return readFileSync(`${rutaProyecto}/${path}`).toString("utf-8");
}

export function existFile(path: string) {
  const rutaProyecto = process.cwd();
  return existsSync(`${rutaProyecto}/${path}`);
}

export function convertParamsToQuery(params: any) {
  if (!params) {
    return "";
  }
  let result = "";
  Object.keys(params).forEach((key) => {
    result += "&";
    result += `${key}=${params[key]}`;
  });
  return encodeURI(result);
}

export function createDocumentWk(htmlEJS: string, opciones: any) {
  return new Promise((resolve, reject) => {
    wkhtmltopdf(htmlEJS, opciones, (error) => {
      if (error) {
        console.log(error);
        reject();
      } else {
        resolve("success");
      }
    });
  });
}

export async function waterMarkFile(path: string, options?: any) {
  const pdf = await PDFDocument.load(readFileSync(path));
  const helveticaFont = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = pdf.getPages();
  pages.map((item) => {
    return item.drawText(options.text, {
      x: 130,
      y: 170,
      size: 90,
      ...options,
      font: helveticaFont,
      color: rgb(0.95, 0.1, 0.1),
      rotate: degrees(45),
    });
  });
  return await pdf.saveAsBase64();
}

export function generateEjsToHtml(
  params: any,
  template: string,
  section: string
) {
  const rutaProyecto = process.cwd();
  const code = uuidv4();
  const rutaArchivo = `${rutaProyecto}/public/temp/${code}.html`;
  const htmlEJS = render(
    readHtml(`templates/${template}/${section}.ejs`),
    params
  );
  writeFileSync(rutaArchivo, htmlEJS, "utf-8");
  return {
    path: `http://localhost:${process.env.PORT || 3000}/temp/${code}.html`,
    file: `${code}.html`,
  };
}
