from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, User, Trip, Stop, Activity

app = Flask(__name__)
CORS(app)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()

# ================= AUTH =================

@app.route('/signup', methods=['POST'])
def signup():
    data = request.json
    user = User(email=data['email'], password=data['password'])
    db.session.add(user)
    db.session.commit()
    return jsonify({"message": "Signup successful"})

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(
        email=data['email'],
        password=data['password']
    ).first()

    if user:
        return jsonify({"user_id": user.id})
    return jsonify({"error": "Invalid credentials"}), 401


@app.route('/trip/<int:trip_id>')
def get_trip(trip_id):
    trip = Trip.query.get(trip_id)
    return jsonify({
        "id": trip.id,
        "name": trip.name,
        "start": trip.start_date,
        "end": trip.end_date
    })

# ================= TRIPS =================
@app.route('/trip', methods=['POST'])
def create_trip():
    data = request.json
    trip = Trip(
        name=data['name'],
        start_date=data['start_date'],
        end_date=data['end_date'],
        description=data['description'],
        user_id=data['user_id']
    )
    db.session.add(trip)
    db.session.commit()
    return jsonify({"message": "Trip created"})


@app.route('/trips/<int:user_id>', methods=['GET'])
def get_trips(user_id):
    trips = Trip.query.filter_by(user_id=user_id).all()
    return jsonify([
        {
            "id": t.id,
            "name": t.name,
            "start": t.start_date,
            "end": t.end_date
        } for t in trips
    ])

@app.route('/trip/<int:trip_id>', methods=['DELETE'])
def delete_trip(trip_id):
    trip = Trip.query.get(trip_id)

    if not trip:
        return jsonify({"error": "Trip not found"}), 404

    db.session.delete(trip)
    db.session.commit()
    return jsonify({"message": "Trip deleted"})

@app.route('/trip/<int:trip_id>', methods=['PUT'])
def update_trip(trip_id):
    data = request.json
    trip = Trip.query.get(trip_id)

    if not trip:
        return jsonify({"error": "Trip not found"}), 404

    trip.name = data['name']
    trip.start_date = data['start_date']
    trip.end_date = data['end_date']
    trip.description = data['description']

    db.session.commit()
    return jsonify({"message": "Trip updated"})



# ================= STOPS =================

@app.route('/stop', methods=['POST'])
def add_stop():
    data = request.json
    stop = Stop(city=data['city'], trip_id=data['trip_id'])
    db.session.add(stop)
    db.session.commit()
    return jsonify({"message": "City added to trip"})

@app.route('/stops/<int:trip_id>', methods=['GET'])
def get_stops(trip_id):
    stops = Stop.query.filter_by(trip_id=trip_id).all()
    return jsonify([
        {"id": s.id, "city": s.city} for s in stops
    ])

# ================= ACTIVITIES =================

@app.route('/activity', methods=['POST'])
def add_activity():
    data = request.json
    activity = Activity(
        name=data['name'],
        cost=data['cost'],
        stop_id=data['stop_id']
    )
    db.session.add(activity)
    db.session.commit()
    return jsonify({"message": "Activity added"})

@app.route('/activities/<int:stop_id>', methods=['GET'])
def get_activities(stop_id):
    activities = Activity.query.filter_by(stop_id=stop_id).all()
    return jsonify([
        {"name": a.name, "cost": a.cost} for a in activities
    ])

# ================= BUDGET =================

@app.route('/budget/<int:trip_id>', methods=['GET'])
def get_budget(trip_id):
    total = 0
    stops = Stop.query.filter_by(trip_id=trip_id).all()

    for stop in stops:
        activities = Activity.query.filter_by(stop_id=stop.id).all()
        for act in activities:
            total += act.cost

    return jsonify({"total_cost": total})

# ================= USER PROFILE =================

@app.route('/user/<int:user_id>', methods=['GET'])
def get_user(user_id):
    user = User.query.get(user_id)
    return jsonify({
        "name": user.name,
        "email": user.email,
        "photo": user.photo,
        "language": user.language,
        "saved": []  # demo saved destinations
    })

@app.route('/user/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.json
    user = User.query.get(user_id)

    user.name = data['name']
    user.email = data['email']
    user.photo = data['photo']
    user.language = data['language']

    db.session.commit()
    return jsonify({"message": "Profile updated"})

@app.route('/user/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    user = User.query.get(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "Account deleted"})


# ================= MAIN =================

if __name__ == "__main__":
    app.run(debug=True)