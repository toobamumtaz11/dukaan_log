
from database.database_connection import get_db_connection


# def save_order(
#     customer_address,
#     payment_method,
#     total_amount,
#     raw_input,
#     items,
#     needs_review=False,
# ):
#     conn = get_db_connection()

#     try:
#         cursor = conn.execute("""
#             INSERT INTO orders
#             (customer_address, payment_method, total_amount, raw_input, needs_review)
#             VALUES (?, ?, ?, ?, ?)
#         """, (
#             customer_address,
#             payment_method,
#             total_amount,
#             raw_input,
#             needs_review,
#         ))
#         order_id = cursor.lastrowid

#         # Older SQLite databases may still have the original SERIAL declaration.
#         conn.execute("UPDATE orders SET id = ? WHERE rowid = ?", (order_id, order_id))
#         conn.executemany("""
#             INSERT INTO order_items (order_id, item_name, quantity, unit_price)
#             VALUES (?, ?, ?, ?)
#         """, [
#             (order_id, name, quantity, unit_price)
#             for name, quantity, unit_price in items
#         ])

#         conn.commit()
#         return order_id

#     finally:
#         conn.close()


def save_verified_order(
    customer_address,
    payment_method,
    total_amount,
    items,
    raw_input=None,
):
    conn = get_db_connection()

    try:
        cursor = conn.execute("""
            INSERT INTO orders
                (customer_address, payment_method, total_amount, raw_input, needs_review, verified)
            VALUES (?, ?, ?, ?, 0, 1)
        """, (customer_address, payment_method, total_amount, raw_input))
        order_id = cursor.lastrowid
        conn.execute(
            "UPDATE orders SET id = ? WHERE rowid = ?",
            (order_id, order_id),
        )
        conn.executemany("""
            INSERT INTO order_items (order_id, item_name, quantity, unit_price)
            VALUES (?, ?, ?, ?)
        """, [
            (order_id, name, quantity, unit_price)
            for name, quantity, unit_price in items
        ])
        conn.commit()
        return order_id

    finally:
        conn.close()


def get_all_orders():
    conn = get_db_connection()

    try:
        cursor = conn.execute("""
            SELECT * FROM orders
            ORDER BY id DESC
        """)

        orders = []
        for row in cursor.fetchall():
            order = dict(row)
            items = conn.execute("""
                SELECT item_name, quantity, unit_price
                FROM order_items
                WHERE order_id = ?
                ORDER BY id
            """, (order["id"],)).fetchall()
            order["items"] = [
                {
                    "name": item["item_name"],
                    "qty": item["quantity"],
                    "unit_price": item["unit_price"],
                }
                for item in items
            ]
            orders.append(order)

        return orders

    finally:
        conn.close()
# benchmark