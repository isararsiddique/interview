import { invoke } from "@tauri-apps/api/core";

let logFilePath: string | null = null;

export const logger = {
  async getLogFilePath(): Promise<string | null> {
    if (logFilePath) {
      return logFilePath;
    }
    
    try {
      const path = await invoke<string>("get_log_file_path_cmd");
      logFilePath = path;
      return path;
    } catch (error) {
      console.error("Failed to get log file path:", error);
      return null;
    }
  },

  async log(level: "info" | "error" | "warn" | "debug", message: string, data?: any) {
    const timestamp = new Date().toISOString();
    
    let dataString = "";
    if (data) {
      try {
        const jsonData = JSON.stringify(data, null, 2);
        if (jsonData.length > 2000) {
          dataString = jsonData.substring(0, 2000) + "\n... (truncated, total length: " + jsonData.length + ")";
        } else {
          dataString = jsonData;
        }
      } catch (e) {
        dataString = String(data);
      }
    }

    const logString = `[${timestamp}] [${level.toUpperCase()}] ${message}${dataString ? "\nData: " + dataString : ""}`;

    try {
      await invoke("write_log", { 
        level: level.toUpperCase(),
        message: logString 
      });
    } catch (error) {
      console.error("Failed to write to log file:", error);
    }

    if (level === "error") {
      console.error(logString);
    } else if (level === "warn") {
      console.warn(logString);
    } else {
      console.log(logString);
    }
  },

  async info(message: string, data?: any) {
    await this.log("info", message, data);
  },

  async error(message: string, data?: any) {
    await this.log("error", message, data);
  },

  async warn(message: string, data?: any) {
    await this.log("warn", message, data);
  },

  async debug(message: string, data?: any) {
    await this.log("debug", message, data);
  },
};

logger.getLogFilePath().then((path) => {
  if (path) {
    console.log(`[Logger] Log file location: ${path}`);
    logger.info("Logger initialized", { logFilePath: path });
  }
}).catch(() => {});

