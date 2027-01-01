import sqlite3
import json

DATABASE_NAME = "briefready.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_NAME)
    connection.row_factory = sqlite3.Row
    return connection


def initialise_database():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS analyses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            original_message TEXT NOT NULL,
            analysis_json TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


def save_analysis(original_message, analysis):
    connection = get_connection()

    cursor = connection.execute(
        """
        INSERT INTO analyses (original_message, analysis_json)
        VALUES (?, ?)
        """,
        (original_message, json.dumps(analysis))
    )

    analysis_id = cursor.lastrowid

    connection.commit()
    connection.close()

    return analysis_id


def get_analysis(analysis_id):
    connection = get_connection()

    row = connection.execute(
        "SELECT * FROM analyses WHERE id = ?",
        (analysis_id,)
    ).fetchone()

    connection.close()

    if row is None:
        return None

    return {
        "id": row["id"],
        "original_message": row["original_message"],
        "analysis": json.loads(row["analysis_json"]),
        "created_at": row["created_at"]
    }
def update_saved_analysis(analysis_id, analysis):
    connection = get_connection()

    cursor = connection.execute(
        """
        UPDATE analyses
        SET analysis_json = ?
        WHERE id = ?
        """,
        (json.dumps(analysis), analysis_id)
    )

    connection.commit()
    updated = cursor.rowcount > 0
    connection.close()

    return updated