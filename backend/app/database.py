import json
import os
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass


def _default_db_path() -> str:
    backend_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_dir = os.getenv("DATA_DIR", os.path.join(backend_root, "data"))
    return os.path.join(data_dir, "app.db")


def get_db_path() -> str:
    return os.getenv("DB_PATH", _default_db_path())


@contextmanager
def get_db():
    db_path = get_db_path()
    db_dir = os.path.dirname(os.path.abspath(db_path))
    if db_dir:
        os.makedirs(db_dir, exist_ok=True)
    conn = sqlite3.connect(db_path, timeout=15.0, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute("PRAGMA foreign_keys = ON;")
        conn.execute("PRAGMA journal_mode = WAL;")
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS scan_history (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                media_type TEXT NOT NULL,
                filename TEXT NOT NULL,
                overall_prediction TEXT NOT NULL,
                average_confidence REAL NOT NULL,
                combined_fake_prob REAL,
                is_simulation INTEGER NOT NULL DEFAULT 0,
                details_json TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
            """
        )
        conn.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_scan_history_user_created
            ON scan_history (user_id, created_at DESC)
            """
        )


def get_user_by_email(email: str) -> Optional[Dict[str, Any]]:
    normalized = email.strip().lower()
    with get_db() as conn:
        row = conn.execute(
            "SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?",
            (normalized,),
        ).fetchone()
        return dict(row) if row else None


def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        row = conn.execute(
            "SELECT id, name, email, created_at FROM users WHERE id = ?",
            (user_id,),
        ).fetchone()
        return dict(row) if row else None


def create_user(name: str, email: str, password_hash: str) -> Dict[str, Any]:
    user_id = str(uuid.uuid4())
    normalized = email.strip().lower()
    created_at = datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO users (id, name, email, password_hash, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (user_id, name.strip(), normalized, password_hash, created_at),
        )
    return {
        "id": user_id,
        "name": name.strip(),
        "email": normalized,
        "created_at": created_at,
    }


def create_scan_record(
    user_id: str,
    media_type: str,
    filename: str,
    overall_prediction: str,
    average_confidence: float,
    combined_fake_prob: Optional[float] = None,
    is_simulation: bool = False,
    details: Optional[Dict[str, Any]] = None,
) -> str:
    scan_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    details_json = json.dumps(details) if details is not None else None
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO scan_history (
                id, user_id, media_type, filename, overall_prediction,
                average_confidence, combined_fake_prob, is_simulation,
                details_json, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                scan_id,
                user_id,
                media_type,
                filename,
                overall_prediction,
                float(average_confidence),
                float(combined_fake_prob) if combined_fake_prob is not None else None,
                1 if is_simulation else 0,
                details_json,
                created_at,
            ),
        )
    return scan_id


def get_user_scans(user_id: str, limit: int = 100) -> List[Dict[str, Any]]:
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT id, user_id, media_type, filename, overall_prediction,
                   average_confidence, combined_fake_prob, is_simulation,
                   details_json, created_at
            FROM scan_history
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (user_id, limit),
        ).fetchall()

    scans: List[Dict[str, Any]] = []
    for row in rows:
        item = dict(row)
        item["is_simulation"] = bool(item["is_simulation"])
        if item.get("details_json"):
            try:
                item["details"] = json.loads(item["details_json"])
            except Exception:
                item["details"] = None
        else:
            item["details"] = None
        item.pop("details_json", None)
        scans.append(item)
    return scans


def delete_user_scans(user_id: str) -> int:
    with get_db() as conn:
        cur = conn.execute("DELETE FROM scan_history WHERE user_id = ?", (user_id,))
        return cur.rowcount


def delete_scan_by_id(user_id: str, scan_id: str) -> bool:
    with get_db() as conn:
        cur = conn.execute(
            "DELETE FROM scan_history WHERE id = ? AND user_id = ?",
            (scan_id, user_id),
        )
        return cur.rowcount > 0
