import "server-only"
import path from "node:path"

export const LOCALES_DIR = path.join(process.cwd(), "data", "locales")
export const LOCALE_FILE_EXT = ".json"
