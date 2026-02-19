use serde::{Deserialize, Serialize};
use tauri::{Manager, Emitter};
use tauri_plugin_opener::OpenerExt;
use crate::logger;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct AuthToken {
    pub token: String,
    pub refresh_token: Option<String>,
    pub expires_at: Option<i64>,
}

#[tauri::command]
pub async fn verify_auth_token(token: String) -> Result<bool, String> {
    let api_url = std::env::var("APP_ENDPOINT")
        .unwrap_or_else(|_| "https://api.meetingcopilot.us".to_string());
    
    let client = reqwest::Client::new();
    let body = serde_json::json!({ "token": token });
    let url = format!("{}/auth/validate-token", api_url);
    
    match client
        .post(&url)
        .header("Content-Type", "application/json")
        .json(&body)
        .send()
        .await
    {
        Ok(response) => {
            let status = response.status();
            let is_success = status.is_success();
            
            if !is_success {
                let status_text = response.text().await.unwrap_or_else(|_| "Unknown error".to_string());
                eprintln!("[Auth] Token verification failed: Status {} - URL: {} - Response: {}", 
                    status.as_u16(), url, status_text);
            }
            
            Ok(is_success)
        },
        Err(e) => {
            eprintln!("[Auth] Token verification network error: {} - URL: {} - Error: {}", e, url, e);
            Ok(true)
        }
    }
}

#[tauri::command]
pub async fn open_login_page(app: tauri::AppHandle) -> Result<(), String> {
    let web_url = std::env::var("WEB_URL")
        .unwrap_or_else(|_| "https://meetingcopilot.us".to_string());
    
    let login_url = format!("{}/auth/login?redirect=desktop", web_url);
    
    let app_clone = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Some(window) = app_clone.get_webview_window("main") {
            let _ = window.emit("auth:login-started", ());
        }
    });
    
    app.opener()
        .open_url(login_url, None::<String>)
        .map_err(|e| format!("Failed to open login page: {}", e))?;
    
    Ok(())
}

#[tauri::command]
pub async fn open_url(app: tauri::AppHandle, url: String) -> Result<(), String> {
    app.opener()
        .open_url(url, None::<String>)
        .map_err(|e| format!("Failed to open URL: {}", e))?;
    
    Ok(())
}

pub fn handle_auth_deeplink(app: &tauri::AppHandle, url: &str) -> Result<(), String> {
    let log_msg = format!("[Auth] Processing deep link URL: {}", url);
    eprintln!("{}", log_msg);
    let app_handle_log = app.clone();
    tauri::async_runtime::spawn(async move {
        let _ = logger::write_log(app_handle_log, "INFO".to_string(), log_msg).await;
    });
    
    let parsed_url = match url::Url::parse(url) {
        Ok(url) => url,
        Err(e) => {
            let error_msg = format!("[Auth] Failed to parse URL: {} - Error: {}", url, e);
            eprintln!("{}", error_msg);
            let app_handle_err = app.clone();
            tauri::async_runtime::spawn(async move {
                let _ = logger::write_log(app_handle_err, "ERROR".to_string(), error_msg.clone()).await;
            });
            return Err(format!("Failed to parse URL: {}", e));
        }
    };
    
    let log_msg = "[Auth] Parsed URL successfully, extracting query params...";
    eprintln!("{}", log_msg);
    let app_handle_log2 = app.clone();
    tauri::async_runtime::spawn(async move {
        let _ = logger::write_log(app_handle_log2, "INFO".to_string(), log_msg.to_string()).await;
    });
    
    let query_str = parsed_url.query().unwrap_or("");
    let log_msg = format!("[Auth] Full URL: {} | Query string: {}", parsed_url, query_str);
    eprintln!("{}", log_msg);
    let app_handle_log3 = app.clone();
    tauri::async_runtime::spawn(async move {
        let _ = logger::write_log(app_handle_log3, "INFO".to_string(), log_msg).await;
    });
    
    let mut token: Option<String> = None;
    let mut refresh_token: Option<String> = None;
    let mut expires_at: Option<i64> = None;
    let mut all_params: Vec<(String, String)> = Vec::new();
    
    for (key, value) in parsed_url.query_pairs() {
        all_params.push((key.to_string(), value.to_string()));
        eprintln!("[Auth] Query param: {} = {} (length: {})", key, 
            if value.len() > 50 { format!("{}...", &value[..50]) } else { value.to_string() },
            value.len());
        match key.as_ref() {
            "token" => {
                token = Some(value.to_string());
                eprintln!("[Auth] Found token parameter, length: {}", value.len());
            },
            "refresh_token" => {
                refresh_token = Some(value.to_string());
                eprintln!("[Auth] Found refresh_token parameter, length: {}", value.len());
            },
            "expires_at" => {
                expires_at = value.parse::<i64>().ok();
                eprintln!("[Auth] Found expires_at parameter: {:?}", expires_at);
            },
            _ => {
                eprintln!("[Auth] Unknown query param: {} = {}", key, value);
        }
    }
    }
    
    eprintln!("[Auth] Total query params found: {}", all_params.len());
    
    if let Some(token_value) = token {
        eprintln!("[Auth] Token extracted successfully, length: {}", token_value.len());
        
        let auth_token = AuthToken {
            token: token_value.clone(),
            refresh_token: refresh_token.clone(),
            expires_at,
        };
        
        eprintln!("[Auth] Created AuthToken object, attempting to get main window...");
        
        if let Some(window) = app.get_webview_window("main") {
            let log_msg = "[Auth] Main window found, showing window and emitting auth:login-success event";
            eprintln!("{}", log_msg);
            let app_handle_window = app.clone();
            tauri::async_runtime::spawn(async move {
                let _ = logger::write_log(app_handle_window, "INFO".to_string(), log_msg.to_string()).await;
            });
            
            let _ = window.show();
            let _ = window.set_focus();
            let _ = window.unminimize();
            
            let token_json = serde_json::to_string(&auth_token).unwrap_or_else(|_| "{}".to_string());
            let escaped_json = token_json
                .replace('\\', "\\\\")
                .replace('"', "\\\"")
                .replace('\n', "\\n")
                .replace('\r', "\\r");
            let store_token_js = format!(
                "localStorage.setItem('meetingCopilot_auth_token', \"{}\"); console.log('[Auth] Token stored directly in localStorage from Rust');",
                escaped_json
            );
            
            if let Err(e) = window.eval(&store_token_js) {
                eprintln!("[Auth] Failed to store token directly in localStorage: {}", e);
            } else {
                eprintln!("[Auth] Token stored directly in localStorage as fallback");
            }
            
            let auth_token_clone = auth_token.clone();
            let app_clone = app.clone();
            let token_value_clone = token_value.clone();
            
            tauri::async_runtime::spawn(async move {
                for attempt in 1..=5 {
                    std::thread::sleep(std::time::Duration::from_millis(300 * attempt as u64));
                    
                    if let Some(window) = app_clone.get_webview_window("main") {
                        match window.emit("auth:login-success", &auth_token_clone) {
                            Ok(_) => {
                                let log_msg = format!("[Auth] Event emitted successfully (attempt {}) with token length: {}", attempt, token_value_clone.len());
                                eprintln!("{}", log_msg);
                                let app_handle_success = app_clone.clone();
                                tauri::async_runtime::spawn(async move {
                                    let _ = logger::write_log(app_handle_success, "INFO".to_string(), log_msg).await;
                                });
                                if attempt == 1 {
                                    break;
                                }
                            },
                            Err(e) => {
                                let error_msg = format!("[Auth] Failed to emit event (attempt {}): {} - Token length: {}", attempt, e, token_value_clone.len());
                                eprintln!("{}", error_msg);
                                if attempt == 5 {
                                    let app_handle_err = app_clone.clone();
                                    tauri::async_runtime::spawn(async move {
                                        let _ = logger::write_log(app_handle_err, "ERROR".to_string(), error_msg.clone()).await;
                                    });
                                }
                            }
                        }
                    }
                }
            });
            
            match window.emit("auth:login-success", &auth_token) {
                Ok(_) => {
                    let log_msg = format!("[Auth] Initial event emitted successfully with token length: {}", token_value.len());
                    eprintln!("{}", log_msg);
                    let app_handle_success = app.clone();
                    tauri::async_runtime::spawn(async move {
                        let _ = logger::write_log(app_handle_success, "INFO".to_string(), log_msg).await;
                    });
                },
                Err(e) => {
                    let error_msg = format!("[Auth] Initial emit failed: {} - Will retry. Token length: {}", e, token_value.len());
                    eprintln!("{}", error_msg);
                    let app_handle_err = app.clone();
                    tauri::async_runtime::spawn(async move {
                        let _ = logger::write_log(app_handle_err, "WARN".to_string(), error_msg.clone()).await;
                    });
                }
            }
        } else {
            let error_msg = "[Auth] Error: Main window not found when trying to emit login success";
            eprintln!("{}", error_msg);
            let app_handle_err = app.clone();
            tauri::async_runtime::spawn(async move {
                let _ = logger::write_log(app_handle_err, "ERROR".to_string(), error_msg.to_string()).await;
            });
            return Err("Main window not found".to_string());
        }
        
        Ok(())
    } else {
        let error_msg = format!(
            "[Auth] Error: No token found in URL query parameters. Available params: {:?}",
            all_params.iter().map(|(k, _)| k.clone()).collect::<Vec<_>>()
        );
        eprintln!("{}", error_msg);
        Err("No token found in URL".to_string())
    }
}
