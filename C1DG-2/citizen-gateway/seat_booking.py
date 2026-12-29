"""
Allotted Seat Booking for your REAL Flask project (citizen-gateway).
In app.py add:
    from seat_booking import register_seat_booking
    register_seat_booking(app)          # uses gateway.db by default
Then add a menu tab linking to the booking section / page in your template.
API: GET /api/seats?centre=..&date=.. | POST /api/book
     GET /api/bookings?mobile=..     | POST /api/cancel
"""
import re, secrets, sqlite3, threading
from datetime import date
from flask import jsonify, request

SLOT_CAPACITY = {"09:00": 20, "10:00": 20, "11:00": 20, "12:00": 15,
                 "14:00": 20, "15:00": 20, "16:00": 15}
_lock = threading.Lock()


def register_seat_booking(app, db_path="gateway.db"):
    def db():
        conn = sqlite3.connect(db_path); conn.row_factory = sqlite3.Row
        conn.execute("""CREATE TABLE IF NOT EXISTS seat_bookings(
            id INTEGER PRIMARY KEY AUTOINCREMENT, booking_code TEXT UNIQUE,
            name TEXT, mobile TEXT, service TEXT, centre TEXT, date TEXT,
            time TEXT, seats INTEGER, priority TEXT, notes TEXT,
            token INTEGER, status TEXT DEFAULT 'booked', created_at TEXT)""")
        return conn

    def booked(conn, centre, day, tm):
        return conn.execute(
            "SELECT COALESCE(SUM(seats),0) s FROM seat_bookings "
            "WHERE centre=? AND date=? AND time=? AND status='booked'",
            (centre, day, tm)).fetchone()["s"]

    @app.get("/api/seats")
    def seats():
        centre, day = request.args.get("centre", ""), request.args.get("date", "")
        conn = db()
        out = [{"time": tm, "allotted": cap, "booked": booked(conn, centre, day, tm),
                "available": cap - booked(conn, centre, day, tm)}
               for tm, cap in SLOT_CAPACITY.items()]
        conn.close(); return jsonify(slots=out)

    @app.post("/api/book")
    def book():
        d = request.get_json(force=True) or {}
        name, mobile = str(d.get("name", "")).strip(), str(d.get("mobile", "")).strip()
        centre, day, tm, n = d.get("centre", ""), d.get("date", ""), d.get("time", ""), int(d.get("seats", 1) or 1)
        if not name or not re.fullmatch(r"[6-9]\d{9}", mobile) or tm not in SLOT_CAPACITY \
                or not (1 <= n <= 4) or day < date.today().isoformat():
            return jsonify(error="Fill name, correct 10-digit mobile, future date and time slot."), 400
        with _lock:
            conn = db(); already = booked(conn, centre, day, tm)
            if already + n > SLOT_CAPACITY[tm]:
                conn.close()
                return jsonify(error=f"Only {SLOT_CAPACITY[tm]-already} seat(s) left in this slot."), 409
            token = conn.execute(
                "SELECT COUNT(*) c FROM seat_bookings WHERE centre=? AND date=? AND time=?",
                (centre, day, tm)).fetchone()["c"] + 1
            code = f"CG-{day.replace('-', '')}-{secrets.token_hex(2).upper()}"
            conn.execute("""INSERT INTO seat_bookings
                (booking_code,name,mobile,service,centre,date,time,seats,priority,notes,token,created_at)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,datetime('now'))""",
                (code, name, mobile, d.get("service", ""), centre, day, tm, n,
                 d.get("priority", "General"), d.get("notes", ""), token))
            conn.commit()
            row = conn.execute("SELECT * FROM seat_bookings WHERE booking_code=?", (code,)).fetchone()
            conn.close()
        return jsonify(booking=dict(row)), 201

    @app.get("/api/bookings")
    def bookings():
        conn = db()
        rows = conn.execute("SELECT * FROM seat_bookings WHERE mobile=? ORDER BY date,time",
                            (request.args.get("mobile", ""),)).fetchall()
        conn.close(); return jsonify(bookings=[dict(r) for r in rows])

    @app.post("/api/cancel")
    def cancel():
        d = request.get_json(force=True) or {}
        conn = db()
        conn.execute("UPDATE seat_bookings SET status='cancelled' WHERE booking_code=? AND mobile=?",
                     (d.get("booking_code", ""), d.get("mobile", "")))
        conn.commit(); conn.close(); return jsonify(ok=True)
