from pathlib import Path
import sqlite3

# set the path PATH(current file) to the database.db file

BASE_DIR = Path(__file__).resolve().parent 
DB_PATH = BASE_DIR / 'database.db'


#  CONNECTION FUNCTION
def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")  # Enable foreign key support
    return conn