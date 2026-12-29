
import sqlite3
from pathlib import Path

# Store the database inside the backend directory.
DATABASE_PATH = Path(__file__).resolve().parents[2] / "trusttrail.db"


def get_database_connection():
    """Create and return a SQLite database connection."""
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database():
    """Create and safely upgrade the TrustTrail database."""
    connection = get_database_connection()

    try:
        # 1. Store normal users and separately provisioned admins.
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL DEFAULT '',
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                role TEXT NOT NULL DEFAULT 'user'
                    CHECK (role IN ('user', 'admin')),
                is_active INTEGER NOT NULL DEFAULT 1
                    CHECK (is_active IN (0, 1)),
                created_at TEXT NOT NULL
            )
            """
        )

        # 2. Safely add full_name to databases created earlier.
        user_columns = connection.execute(
            "PRAGMA table_info(users)"
        ).fetchall()

        existing_user_columns = {
            column["name"] for column in user_columns
        }

        if "full_name" not in existing_user_columns:
            connection.execute(
                """
                ALTER TABLE users
                ADD COLUMN full_name TEXT NOT NULL DEFAULT ''
                """
            )

        # 3. Store hashed OTPs, never the actual OTP.
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS email_otps (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL COLLATE NOCASE,
                otp_hash TEXT NOT NULL,
                purpose TEXT NOT NULL
                    CHECK (purpose IN ('login', 'registration')),
                expires_at TEXT NOT NULL,
                attempts INTEGER NOT NULL DEFAULT 0,
                consumed_at TEXT,
                created_at TEXT NOT NULL
            )
            """
        )

        # 4. Store hashes of session tokens, not raw tokens.
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS user_sessions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                token_hash TEXT NOT NULL UNIQUE,
                expires_at TEXT NOT NULL,
                revoked_at TEXT,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
                    ON DELETE CASCADE
            )
            """
        )

        # 5. Preserve existing investigation history and associate
        # future records with their authenticated owner.
        columns = connection.execute(
            "PRAGMA table_info(analysis_history)"
        ).fetchall()

        existing_column_names = {
            column["name"] for column in columns
        }

        if columns and "user_id" not in existing_column_names:
            connection.execute(
                """
                ALTER TABLE analysis_history
                ADD COLUMN user_id INTEGER
                    REFERENCES users(id) ON DELETE SET NULL
                """
            )

        # 6. Add indexes for commonly queried fields.
        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_otps_email "
            "ON email_otps(email)"
        )

        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_sessions_user "
            "ON user_sessions(user_id)"
        )

        connection.execute(
            "CREATE INDEX IF NOT EXISTS idx_history_user "
            "ON analysis_history(user_id)"
        )

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()
