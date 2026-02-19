use std::fs::OpenOptions;
use std::io::Write;
use std::path::PathBuf;
use tauri::Manager;

fn get_log_file_path(app: &tauri::AppHandle) -> PathBuf {
    let app_data_dir = app.path()
        .app_data_dir()
        .unwrap_or_else(|_| {
            std::env::current_dir()
                .unwrap_or_else(|_| PathBuf::from("."))
        });
    
    std::fs::create_dir_all(&app_data_dir).ok();
    app_data_dir.join("meetingcopilot.log")
}

#[tauri::command]
pub async fn write_log(app: tauri::AppHandle, _level: String, message: String) -> Result<(), String> {
    let log_file = get_log_file_path(&app);
    
    let mut file = OpenOptions::new()
        .create(true)
        .append(true)
        .open(&log_file)
        .map_err(|e| format!("Failed to open log file: {}", e))?;
    
    writeln!(file, "{}", message)
        .map_err(|e| format!("Failed to write to log file: {}", e))?;
    
    Ok(())
}

#[tauri::command]
pub async fn get_log_file_path_cmd(app: tauri::AppHandle) -> Result<String, String> {
    let log_file = get_log_file_path(&app);
    log_file
        .to_str()
        .ok_or_else(|| "Invalid log file path".to_string())
        .map(|s| s.to_string())
}

