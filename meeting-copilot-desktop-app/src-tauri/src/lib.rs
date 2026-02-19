mod api;
mod auth;
mod capture;
mod shortcuts;
mod window;
mod logger;
use std::collections::VecDeque;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex, Once};
use tauri::{AppHandle, Listener, Manager, WebviewWindow};
use tauri_plugin_posthog::{init as posthog_init, PostHogConfig, PostHogOptions};
use tokio::sync::oneshot;
use tokio::task::JoinHandle;
mod speaker;
use capture::CaptureState;
use speaker::VadConfig;
use serde_json;

fn init_tracing() {
    static INIT: Once = Once::new();
    INIT.call_once(|| {
        let default_filter = "meetingCopilot=debug,meeting_copilot_lib=debug";
        let env_filter = std::env::var("RUST_LOG").unwrap_or_else(|_| default_filter.to_string());
        if let Err(err) = tracing_subscriber::fmt()
            .with_env_filter(env_filter)
            .try_init()
        {
            eprintln!("[tracing] init skipped: {err}");
        }
    });
}

#[cfg(target_os = "macos")]
#[allow(deprecated)]
use tauri_nspanel::{cocoa::appkit::NSWindowCollectionBehavior, panel_delegate, WebviewWindowExt};

struct SpeechWaiter {
    id: u64,
    sender: oneshot::Sender<Result<String, String>>,
}

#[derive(Default)]
pub struct AudioState {
    stream_task: Arc<Mutex<Option<JoinHandle<()>>>>,
    vad_config: Arc<Mutex<VadConfig>>,
    is_capturing: Arc<Mutex<bool>>,
    pending_speech: Arc<Mutex<VecDeque<SpeechWaiter>>>,
    speech_waiter_counter: AtomicU64,
}

impl AudioState {
    fn enqueue_speech_waiter(
        &self,
        sender: oneshot::Sender<Result<String, String>>,
    ) -> u64 {
        let id = self.speech_waiter_counter.fetch_add(1, Ordering::SeqCst);
        if let Ok(mut queue) = self.pending_speech.lock() {
            queue.push_back(SpeechWaiter { id, sender });
        }
        id
    }

    fn remove_speech_waiter(&self, id: u64) {
        if let Ok(mut queue) = self.pending_speech.lock() {
            if let Some(pos) = queue.iter().position(|waiter| waiter.id == id) {
                queue.remove(pos);
            }
        }
    }

    fn resolve_next_speech_waiter(&self, result: Result<String, String>) {
        if let Ok(mut queue) = self.pending_speech.lock() {
            if let Some(waiter) = queue.pop_front() {
                let _ = waiter.sender.send(result);
            }
        }
    }

}

#[tauri::command]
fn get_app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    init_tracing();
    let posthog_api_key = option_env!("POSTHOG_API_KEY").unwrap_or("").to_string();
    let mut builder = tauri::Builder::default()
        .manage(AudioState::default())
        .manage(CaptureState::default())
        .manage(shortcuts::WindowVisibility {
            is_hidden: Mutex::new(false),
        })
        .manage(shortcuts::RegisteredShortcuts::default())
        .manage(shortcuts::MoveWindowState::default())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_deep_link::init())
        .plugin(posthog_init(PostHogConfig {
            api_key: posthog_api_key,
            options: Some(PostHogOptions {
                disable_session_recording: Some(true),
                capture_pageview: Some(false),
                capture_pageleave: Some(false),
                ..Default::default()
            }),
            ..Default::default()
        }))
        .plugin(tauri_plugin_machine_uid::init());
    #[cfg(target_os = "macos")]
    {
        builder = builder.plugin(tauri_nspanel::init());
    }
    let mut builder = builder
        .invoke_handler(tauri::generate_handler![
            get_app_version,
            window::set_window_height,
            window::open_dashboard,
            window::toggle_dashboard,
            window::move_window,
            window::start_window_drag,
            window::set_overlay_visibility,
            capture::capture_to_base64,
            capture::start_screen_capture,
            capture::capture_selected_area,
            capture::close_overlay_window,
            capture::save_screenshot_to_file,
            capture::wait_for_captured_selection,
            shortcuts::check_shortcuts_registered,
            shortcuts::get_registered_shortcuts,
            shortcuts::update_shortcuts,
            shortcuts::validate_shortcut_key,
            shortcuts::set_app_icon_visibility,
            shortcuts::set_always_on_top,
            shortcuts::exit_app,
            api::transcribe_audio,
            api::chat_stream_response,
            api::fetch_models,
            api::create_system_prompt,
            api::get_activity,
            speaker::start_system_audio_capture,
            speaker::stop_system_audio_capture,
            speaker::manual_stop_continuous,
            speaker::check_system_audio_access,
            speaker::request_system_audio_access,
            speaker::get_vad_config,
            speaker::update_vad_config,
            speaker::get_capture_status,
            speaker::get_audio_sample_rate,
            speaker::wait_for_speech_once,
            auth::verify_auth_token,
            auth::open_login_page,
            auth::open_url,
            logger::write_log,
            logger::get_log_file_path_cmd,
        ])
        .setup(|app| {
            window::setup_main_window(app).expect("Failed to setup main window");
            #[cfg(target_os = "macos")]
            init(app.app_handle());

            let app_handle = app.handle().clone();
            let app_handle_init_log = app.handle().clone();
            
            tauri::async_runtime::spawn(async move {
                let _ = logger::write_log(
                    app_handle_init_log.clone(),
                    "INFO".to_string(),
                    "[Setup] App setup started, registering deep link listener...".to_string(),
                ).await;
            });
            
            let app_handle_for_log = app.handle().clone();
            let _ = app.listen("deep-link://new-url", move |event| {
                let app_handle_log = app_handle_for_log.clone();
                let app_handle_auth = app_handle.clone();
                
                let log_to_file = |msg: String| {
                    let app_handle_clone = app_handle_log.clone();
                    tauri::async_runtime::spawn(async move {
                        let _ = logger::write_log(app_handle_clone, "INFO".to_string(), msg).await;
                    });
                };
                
                let log_msg = "[DeepLink] ========== DEEP LINK EVENT RECEIVED ==========";
                eprintln!("{}", log_msg);
                log_to_file(log_msg.to_string());
                
                let payload_type = std::any::type_name_of_val(event.payload());
                let log_msg = format!("[DeepLink] Event payload type: {:?}", payload_type);
                eprintln!("{}", log_msg);
                log_to_file(log_msg.clone());
                
                let payload_str = event.payload().to_string();
                let log_msg = format!("[DeepLink] Raw payload: {:?}", event.payload());
                eprintln!("{}", log_msg);
                log_to_file(log_msg.clone());
                
                let url_str = if payload_str.starts_with('[') {
                    match serde_json::from_str::<Vec<String>>(&payload_str) {
                        Ok(urls) if !urls.is_empty() => {
                            let first_url = urls[0].clone();
                            let log_msg = format!("[DeepLink] Extracted URL from JSON array: {}", first_url);
                            eprintln!("{}", log_msg);
                            log_to_file(log_msg.clone());
                            first_url
                        },
                        _ => {
                            payload_str.trim_matches(|c| c == '[' || c == ']' || c == '"').to_string()
                        }
                    }
                } else {
                    payload_str.replace("\"", "")
                };
                
                let log_msg = format!("[DeepLink] Parsed URL string: {}", url_str);
                eprintln!("{}", log_msg);
                log_to_file(log_msg.clone());
                
                let log_msg = format!("[DeepLink] URL length: {}", url_str.len());
                eprintln!("{}", log_msg);
                log_to_file(log_msg.clone());
                
                if url_str.starts_with("meetingcopilot://") {
                    let log_msg = "[DeepLink] ✓ URL starts with meetingcopilot:// - Handling auth deep link...";
                    eprintln!("{}", log_msg);
                    log_to_file(log_msg.to_string());
                    
                    match auth::handle_auth_deeplink(&app_handle_auth, &url_str) {
                        Ok(_) => {
                            let log_msg = "[DeepLink] ✓ Successfully handled auth deep link";
                            eprintln!("{}", log_msg);
                            log_to_file(log_msg.to_string());
                        },
                        Err(e) => {
                            let log_msg = format!("[DeepLink] ✗ Failed to handle auth deep link: {}", e);
                            eprintln!("{}", log_msg);
                            let app_handle_err = app_handle_log.clone();
                            tauri::async_runtime::spawn(async move {
                                let _ = logger::write_log(app_handle_err, "ERROR".to_string(), log_msg).await;
                            });
                        }
                    }
                } else {
                    let first_50 = url_str.chars().take(50).collect::<String>();
                    let log_msg = format!("[DeepLink] ✗ URL does NOT start with meetingcopilot:// - First 50 chars: {}", first_50);
                    eprintln!("{}", log_msg);
                    let app_handle_warn = app_handle_log.clone();
                    tauri::async_runtime::spawn(async move {
                        let _ = logger::write_log(app_handle_warn, "WARN".to_string(), log_msg).await;
                    });
                }
                
                let log_msg = "[DeepLink] ==============================================";
                eprintln!("{}", log_msg);
                log_to_file(log_msg.to_string());
            });
            
            let app_handle_for_init_log = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                let _ = logger::write_log(
                    app_handle_for_init_log.clone(),
                    "INFO".to_string(),
                    "[DeepLink] Deep link listener registered and ready - listening for 'deep-link://new-url' events".to_string(),
                ).await;
                eprintln!("[DeepLink] Deep link listener registered and ready");
            });

            #[cfg(desktop)]
            {
                use tauri_plugin_autostart::MacosLauncher;

                #[allow(deprecated, unexpected_cfgs)]
                if let Err(e) = app.handle().plugin(tauri_plugin_autostart::init(
                    MacosLauncher::LaunchAgent,
                    Some(vec![]),
                )) {
                    eprintln!("Failed to initialize autostart plugin: {}", e);
                }
            }

            app.handle()
                .plugin(
                    tauri_plugin_global_shortcut::Builder::new()
                        .with_handler(move |app, shortcut, event| {
                            use tauri_plugin_global_shortcut::{Shortcut, ShortcutState};

                            let action_id = {
                                let state = app.state::<shortcuts::RegisteredShortcuts>();
                                let registered = match state.shortcuts.lock() {
                                    Ok(guard) => guard,
                                    Err(poisoned) => {
                                        eprintln!("Mutex poisoned in handler, recovering...");
                                        poisoned.into_inner()
                                    }
                                };

                                registered.iter().find_map(|(action_id, shortcut_str)| {
                                    if let Ok(s) = shortcut_str.parse::<Shortcut>() {
                                        if &s == shortcut {
                                            return Some(action_id.clone());
                                        }
                                    }
                                    None
                                })
                            };

                            if let Some(action_id) = action_id {
                                match event.state() {
                                    ShortcutState::Pressed => {
                                        if let Some(direction) =
                                            action_id.strip_prefix("move_window_")
                                        {
                                            shortcuts::start_move_window(app, direction);
                                        } else {
                                            eprintln!("Shortcut triggered: {}", action_id);
                                            shortcuts::handle_shortcut_action(app, &action_id);
                                        }
                                    }
                                    ShortcutState::Released => {
                                        if let Some(direction) =
                                            action_id.strip_prefix("move_window_")
                                        {
                                            shortcuts::stop_move_window(app, direction);
                                        }
                                    }
                                }
                            }
                        })
                        .build(),
                )
                .expect("Failed to initialize global shortcut plugin");
            if let Err(e) = shortcuts::setup_global_shortcuts(app.handle()) {
                eprintln!("Failed to setup global shortcuts: {}", e);
            }
            Ok(())
        });

    #[cfg(target_os = "macos")]
    {
        builder = builder.plugin(tauri_plugin_macos_permissions::init());
    }

    builder
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

#[cfg(target_os = "macos")]
#[allow(deprecated, unexpected_cfgs)]
fn init(app_handle: &AppHandle) {
    let window: WebviewWindow = app_handle.get_webview_window("main").unwrap();

    let panel = window.to_panel().unwrap();

    let delegate = panel_delegate!(MyPanelDelegate {
        window_did_become_key,
        window_did_resign_key
    });

    let handle = app_handle.to_owned();

    delegate.set_listener(Box::new(move |delegate_name: String| {
        match delegate_name.as_str() {
            "window_did_become_key" => {
                let app_name = handle.package_info().name.to_owned();

                println!("[info]: {:?} panel becomes key window!", app_name);
            }
            "window_did_resign_key" => {
                println!("[info]: panel resigned from key window!");
            }
            _ => (),
        }
    }));

    // Set the window to float level
    #[allow(non_upper_case_globals)]
    const NSFloatWindowLevel: i32 = 4;
    panel.set_level(NSFloatWindowLevel);

    #[allow(non_upper_case_globals)]
    const NSWindowStyleMaskNonActivatingPanel: i32 = 1 << 7;
    panel.set_style_mask(NSWindowStyleMaskNonActivatingPanel);

    #[allow(deprecated)]
    panel.set_collection_behaviour(
        NSWindowCollectionBehavior::NSWindowCollectionBehaviorFullScreenAuxiliary
            | NSWindowCollectionBehavior::NSWindowCollectionBehaviorCanJoinAllSpaces,
    );

    panel.set_delegate(delegate);
}