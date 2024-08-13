import { config } from "dotenv";

config();

export const constantes = {
  port: process.env.PORT || "3000",
  public: process.env.STORAGE_NFS_PUBLIC || "public",
  templates: process.env.STOTAGE_NFS_TEMPLATES || "templates",
  temp: process.env.STOTAGE_NFS_TEMP || "temp",
};
