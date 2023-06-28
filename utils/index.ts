import { existsSync, readFileSync } from "fs";

export function readHtml(path: string) {
  const rutaProyecto = process.cwd();
  return readFileSync(`${rutaProyecto}/${path}`).toString("utf-8");
}

export function existFile(path: string) {
  const rutaProyecto = process.cwd();
  return existsSync(`${rutaProyecto}/${path}`);
}

export function convertParamsToQuery(params: any) {
  if(!params) {
    return ""
  }
  let result = "";
  Object.keys(params).forEach((key) => {
    result += "&";
    result += `${key}=${params[key]}`;
  });
  return encodeURI(result);
}
