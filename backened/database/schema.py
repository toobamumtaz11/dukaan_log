from database.database_connection import get_db_connection

def initialize_database():
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_address TEXT NOT NULL,
                payment_method VARCHAR(20) DEFAULT 'COD',
                total_amount NUMERIC(10, 2) NOT NULL,
                raw_input TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                needs_review INTEGER NOT NULL DEFAULT 0,
                verified INTEGER NOT NULL DEFAULT 0
            );
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
                item_name VARCHAR(100) NOT NULL,
                quantity INTEGER NOT NULL,
                unit_price NUMERIC(10, 2) NOT NULL
            );
        """)

        order_columns = {
            row["name"] for row in cursor.execute("PRAGMA table_info(orders)")
        }
        if "needs_review" not in order_columns:
            cursor.execute(
                "ALTER TABLE orders ADD COLUMN needs_review INTEGER NOT NULL DEFAULT 0"
            )
        if "verified" not in order_columns:
            cursor.execute(
                "ALTER TABLE orders ADD COLUMN verified INTEGER NOT NULL DEFAULT 0"
            )

        conn.commit()
        print("DukaanLog SQLite tables initialized successfully!")
    finally:
        cursor.close()
        conn.close()

# after creating this the input data save here and we will initialize the db to app.py 
# after initializing the db we will call the save_benchmarks and save_posts functions in the comparison.py file to save the input data to the database  