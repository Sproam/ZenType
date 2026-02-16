// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use rusqlite::{params, Connection, Result};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;
use tauri::{State, Manager};
use std::fs;
use std::path::PathBuf;

#[derive(Serialize, Deserialize, Debug)]
struct Record {
    id: Option<i32>,
    wpm: f32,
    accuracy: f32,
    duration: i32,
    created_at: String,
}

#[derive(Serialize, Deserialize, Debug)]
struct Note {
    id: i32,
    title: String,
    content: String,
    created_at: String,
    updated_at: String,
}

#[derive(Serialize, Debug, Default)]
struct Summary {
    max_wpm: f32,
    avg_accuracy: f32,
    total_races: i32,
}

struct AppState {
    db_path: PathBuf,
}

fn init_db(path: &PathBuf) -> Result<()> {
    let conn = Connection::open(path)?;
    conn.execute(
        "CREATE TABLE IF NOT EXISTS records (
            id INTEGER PRIMARY KEY,
            wpm REAL NOT NULL,
            accuracy REAL NOT NULL,
            duration INTEGER NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )",
        [],
    )?;
    conn.execute(
        "CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )",
        [],
    )?;
    Ok(())
}

#[tauri::command]
fn get_word_list(category: String) -> Vec<String> {
    // In a real app, this would read from assets/resources.
    // For this demo, we provide hardcoded lists.
    match category.as_str() {
        "code" => vec![
            "function", "const", "let", "var", "return", "import", "export", "class", "interface", "extends"
        ],
        "english" | _ => vec![
            "the", "be", "to", "of", "and", "a", "in", "that", "have", "it", 
            "for", "not", "on", "with", "he", "as", "you", "do", "at", "this",
            "but", "his", "by", "from", "they", "we", "say", "her", "she", "or",
            "an", "will", "my", "one", "all", "would", "there", "their", "what"
        ],
    }
    .iter().map(|s| s.to_string()).collect()
}

#[tauri::command]
fn save_record(state: State<AppState>, wpm: f32, accuracy: f32, duration: i32) -> Result<(), StringStringError> {
    let conn = Connection::open(&state.db_path).map_err(|e| StringStringError(e.to_string()))?;
    
    conn.execute(
        "INSERT INTO records (wpm, accuracy, duration) VALUES (?1, ?2, ?3)",
        params![wpm, accuracy, duration],
    ).map_err(|e| StringStringError(e.to_string()))?;

    Ok(())
}

#[tauri::command]
fn get_statistics(state: State<AppState>) -> Result<Summary, StringStringError> {
    let conn = Connection::open(&state.db_path).map_err(|e| StringStringError(e.to_string()))?;
    
    let mut stmt = conn.prepare("SELECT MAX(wpm), AVG(accuracy), COUNT(*) FROM records").map_err(|e| StringStringError(e.to_string()))?;
    
    let summary = stmt.query_row([], |row| {
        Ok(Summary {
            max_wpm: row.get::<_, Option<f32>>(0)?.unwrap_or(0.0),
            avg_accuracy: row.get::<_, Option<f32>>(1)?.unwrap_or(0.0),
            total_races: row.get::<_, i32>(2)?,
        })
    }).map_err(|e| StringStringError(e.to_string()))?;

    Ok(summary)
}

#[tauri::command]
fn list_notes(state: State<AppState>) -> Result<Vec<Note>, StringStringError> {
    let conn = Connection::open(&state.db_path).map_err(|e| StringStringError(e.to_string()))?;
    let mut stmt = conn
        .prepare("SELECT id, title, content, created_at, updated_at FROM notes ORDER BY updated_at DESC")
        .map_err(|e| StringStringError(e.to_string()))?;

    let rows = stmt
        .query_map([], |row| {
            Ok(Note {
                id: row.get(0)?,
                title: row.get(1)?,
                content: row.get(2)?,
                created_at: row.get(3)?,
                updated_at: row.get(4)?,
            })
        })
        .map_err(|e| StringStringError(e.to_string()))?;

    let mut notes = Vec::new();
    for note in rows {
        notes.push(note.map_err(|e| StringStringError(e.to_string()))?);
    }

    Ok(notes)
}

#[tauri::command]
fn save_note(
    state: State<AppState>,
    id: Option<i32>,
    title: String,
    content: String,
) -> Result<Note, StringStringError> {
    let conn = Connection::open(&state.db_path).map_err(|e| StringStringError(e.to_string()))?;

    if let Some(note_id) = id {
        conn.execute(
            "UPDATE notes SET title = ?1, content = ?2, updated_at = CURRENT_TIMESTAMP WHERE id = ?3",
            params![title, content, note_id],
        )
        .map_err(|e| StringStringError(e.to_string()))?;

        let note = conn
            .query_row(
                "SELECT id, title, content, created_at, updated_at FROM notes WHERE id = ?1",
                params![note_id],
                |row| {
                    Ok(Note {
                        id: row.get(0)?,
                        title: row.get(1)?,
                        content: row.get(2)?,
                        created_at: row.get(3)?,
                        updated_at: row.get(4)?,
                    })
                },
            )
            .map_err(|e| StringStringError(e.to_string()))?;

        Ok(note)
    } else {
        conn.execute(
            "INSERT INTO notes (title, content) VALUES (?1, ?2)",
            params![title, content],
        )
        .map_err(|e| StringStringError(e.to_string()))?;

        let note_id = conn.last_insert_rowid() as i32;
        let note = conn
            .query_row(
                "SELECT id, title, content, created_at, updated_at FROM notes WHERE id = ?1",
                params![note_id],
                |row| {
                    Ok(Note {
                        id: row.get(0)?,
                        title: row.get(1)?,
                        content: row.get(2)?,
                        created_at: row.get(3)?,
                        updated_at: row.get(4)?,
                    })
                },
            )
            .map_err(|e| StringStringError(e.to_string()))?;

        Ok(note)
    }
}

#[derive(Serialize)]
struct StringStringError(String);

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let app_handle = app.handle();
            let app_data_dir = app.path().app_data_dir().expect("failed to get app data dir");
            
            if !app_data_dir.exists() {
                fs::create_dir_all(&app_data_dir).expect("failed to create app data dir");
            }
            
            let db_path = app_data_dir.join("zentype.db");
            init_db(&db_path).expect("failed to init db");

            app.manage(AppState { db_path });

            Ok(())
        })
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            get_word_list,
            save_record,
            get_statistics,
            list_notes,
            save_note
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
