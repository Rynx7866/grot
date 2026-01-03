from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

# ---------- USER ----------
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    email = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(100))
    photo = db.Column(db.String(300))
    language = db.Column(db.String(50))


# ---------- TRIP ----------
class Trip(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    start_date = db.Column(db.String(20))
    end_date = db.Column(db.String(20))
    description = db.Column(db.String(200))
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))

# ---------- CITY STOP ----------
class Stop(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    city = db.Column(db.String(100))
    trip_id = db.Column(db.Integer, db.ForeignKey('trip.id'))

# ---------- ACTIVITY ----------
class Activity(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    cost = db.Column(db.Integer)
    stop_id = db.Column(db.Integer, db.ForeignKey('stop.id'))
