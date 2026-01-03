const API = "http://127.0.0.1:5000";

/* LOGIN */
function login() {
  if (!email.value || !password.value) {
    loginMsg.innerText = "All fields are required";
    return;
  }

  fetch(API + "/login", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      email: email.value,
      password: password.value
    })
  })
  .then(r => r.json())
  .then(d => {
    if (d.user_id) {
      localStorage.setItem("user_id", d.user_id);
      location.href = "dashboard.html";
    } else {
      loginMsg.innerText = "Invalid credentials";
    }
  });
}

/* SIGNUP */
function signup() {
  if (!signupEmail.value || signupPassword.value.length < 6) {
    signupMsg.innerText = "Valid email & password required";
    return;
  }

  fetch(API + "/signup", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      email: signupEmail.value,
      password: signupPassword.value
    })
  })
  .then(r => r.json())
  .then(d => signupMsg.innerText = d.message);
}

/* FORGOT PASSWORD */
function resetPassword() {
  if (!resetEmail.value) {
    resetMsg.innerText = "Email required";
    return;
  }
  resetMsg.innerText = "Password reset link sent (demo)";
}

/* ================= DASHBOARD ================= */

function loadDashboard() {
  const userId = localStorage.getItem("user_id");
  if (!userId) {
    location.href = "login.html";
    return;
  }

  fetch(`${API}/trips/${userId}`)
    .then(res => res.json())
    .then(trips => {
      const container = document.getElementById("recentTrips");
      container.innerHTML = "";

      if (trips.length === 0) {
        container.innerHTML = "<p class='muted'>No trips yet. Start planning!</p>";
        return;
      }

      trips.slice(0, 3).forEach(trip => {
        container.innerHTML += `
          <div class="recent-trip">
            <strong>${trip.name}</strong>
            <span>${trip.start} → ${trip.end}</span>
          </div>
        `;
      });
    });
}

/* ================= CREATE TRIP ================= */

function saveTrip() {
  const name = tripName.value.trim();
  const start = startDate.value;
  const end = endDate.value;
  const desc = tripDesc.value.trim();

  if (!name || !start || !end) {
    tripMsg.innerText = "Trip name and dates are required";
    return;
  }

  if (new Date(start) > new Date(end)) {
    tripMsg.innerText = "End date must be after start date";
    return;
  }

  fetch(API + "/trip", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name,
      start_date: start,
      end_date: end,
      description: desc,
      user_id: localStorage.getItem("user_id")
    })
  })
  .then(res => res.json())
  .then(() => {
    location.href = "my-trips.html";
  })
  .catch(() => {
    tripMsg.innerText = "Error saving trip";
  });
}

/* ================= MY TRIPS ================= */

function loadTrips() {
    const userId = localStorage.getItem("user_id");
    if (!userId) return;

    fetch(`${API}/trips/${userId}`)
        .then(res => res.json())
        .then(trips => {
            const container = document.getElementById("tripList");
            container.innerHTML = "";

            if (trips.length === 0) {
                container.innerHTML = "<p>No trips found. Start planning!</p>";
                return;
            }

            trips.forEach(trip => {
                container.innerHTML += `
                    <div class="trip-card">
                        <h3>${trip.name}</h3>
                        <p>${trip.start} → ${trip.end}</p>
                        <p>🌍 Destinations: 0</p>

                        <div class="trip-actions">
                            <button onclick="viewTrip(${trip.id})">View</button>
                            <button class="btn-outline" onclick="editTrip(${trip.id})">Edit</button>
                            <button class="btn-danger" onclick="deleteTrip(${trip.id})">Delete</button>
                        </div>
                    </div>
                `;
            });
        })
        .catch(err => {
            console.error(err);
            alert("Failed to load trips");
        });
}

function deleteTrip(tripId) {
    if (!confirm("Are you sure you want to delete this trip?")) return;

    fetch(`${API}/trip/${tripId}`, {
        method: "DELETE"
    })
    .then(res => {
        if (!res.ok) throw new Error("Delete failed");
        return res.json();
    })
    .then(() => {
        loadTrips();
    })
    .catch(err => {
        console.error(err);
        alert("Error deleting trip");
    });
}


/* VIEW TRIP */
function viewTrip(tripId) {
  localStorage.setItem("trip_id", tripId);
  location.href = "itinerary-builder.html";
}

/* EDIT TRIP */
function editTrip(tripId) {
  localStorage.setItem("trip_id", tripId);
  location.href = "create-trip.html"; // reuse form for editing
}

/* DELETE TRIP */
function deleteTrip(tripId) {
  if (!confirm("Are you sure you want to delete this trip?")) return;

  fetch(`${API}/trip/${tripId}`, {
    method: "DELETE"
  })
  .then(() => loadMyTrips());
}

/* ================= ITINERARY BUILDER ================= */

/* ADD STOP */
function addStop() {
    const tripId = localStorage.getItem("active_trip_id");
    const city = document.getElementById("cityName").value;

    if (!tripId) {
        alert("No active trip selected");
        return;
    }

    if (!city) {
        alert("Please enter a city");
        return;
    }

    fetch(`${API}/stop`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            city: city,
            trip_id: tripId
        })
    })
    .then(res => res.json())
    .then(() => {
        document.getElementById("cityName").value = "";
        loadStops();
    })
    .catch(err => {
        console.error(err);
        alert("Failed to add stop");
    });
}


/* LOAD STOPS */
function loadStops() {
    const tripId = localStorage.getItem("active_trip_id");
    if (!tripId) return;

    fetch(`${API}/stops/${tripId}`)
        .then(res => res.json())
        .then(stops => {
            const container = document.getElementById("stopList");
            container.innerHTML = "";

            if (stops.length === 0) {
                container.innerHTML = "<p class='muted'>No stops added yet</p>";
                return;
            }

            stops.forEach(stop => {
                container.innerHTML += `
                    <div class="stop-card">
                        <h4>📍 ${stop.city}</h4>
                    </div>
                `;
            });
        });
}


/* ADD ACTIVITY */
function addActivityPrompt(stopId) {
  const name = prompt("Activity name:");
  const time = prompt("Time (e.g. 10:00 AM):");
  const cost = prompt("Cost:");

  if (!name || !time || !cost) return;

  fetch(`${API}/activity`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: `${name} (${time})`,
      cost: parseInt(cost),
      stop_id: stopId
    })
  }).then(() => loadActivities(stopId));
}

/* LOAD ACTIVITIES */
function loadActivities(stopId) {
  fetch(`${API}/activities/${stopId}`)
    .then(res => res.json())
    .then(activities => {
      const container = document.getElementById(`activities-${stopId}`);
      container.innerHTML = "";

      activities.forEach(a => {
        container.innerHTML += `
          <div class="activity-item">
            <span>${a.name}</span>
            <strong>₹${a.cost}</strong>
          </div>
        `;
      });
    });
}

/* DRAG & DROP REORDER */
function enableDragAndDrop() {
  const cards = document.querySelectorAll(".stop-card");
  let dragged;

  cards.forEach(card => {
    card.addEventListener("dragstart", () => dragged = card);
    card.addEventListener("dragover", e => e.preventDefault());
    card.addEventListener("drop", e => {
      e.preventDefault();
      if (dragged !== card) {
        card.parentNode.insertBefore(dragged, card);
      }
    });
  });
}

/* ================= ITINERARY VIEW ================= */

let itineraryViewMode = "timeline"; // timeline | list

function loadItineraryView() {
  const tripId = localStorage.getItem("trip_id");
  if (!tripId) {
    location.href = "my-trips.html";
    return;
  }

  fetch(`${API}/stops/${tripId}`)
    .then(res => res.json())
    .then(stops => {
      const container = document.getElementById("itineraryView");
      container.innerHTML = "";

      if (stops.length === 0) {
        container.innerHTML = "<p class='muted'>No itinerary created yet.</p>";
        return;
      }

      stops.forEach((stop, index) => {
        container.innerHTML += `
          <div class="itinerary-day">
            <div class="day-header">
              <h3>Day ${index + 1} – ${stop.city}</h3>
              <span>${stop.start} → ${stop.end}</span>
            </div>

            <div id="activities-${stop.id}" class="itinerary-activities"></div>
          </div>
        `;

        loadItineraryActivities(stop.id);
      });
    });
}

function loadItineraryActivities(stopId) {
  fetch(`${API}/activities/${stopId}`)
    .then(res => res.json())
    .then(activities => {
      const container = document.getElementById(`activities-${stopId}`);
      container.innerHTML = "";

      if (activities.length === 0) {
        container.innerHTML = "<p class='muted'>No activities added.</p>";
        return;
      }

      activities.forEach(act => {
        container.innerHTML += `
          <div class="itinerary-activity">
            <span>${act.name}</span>
            <strong>₹${act.cost}</strong>
          </div>
        `;
      });
    });
}

/* VIEW MODE TOGGLE */
function toggleItineraryView() {
  itineraryViewMode =
    itineraryViewMode === "timeline" ? "list" : "timeline";

  document.getElementById("itineraryView").classList.toggle("list-view");
  document.getElementById("viewModeText").innerText =
    itineraryViewMode === "timeline"
      ? "Timeline View"
      : "List View";
}

/* ================= CITY SEARCH ================= */

const cityDatabase = [
  { name: "Paris", country: "France", region: "Europe", cost: "High", popularity: "★★★★★" },
  { name: "Rome", country: "Italy", region: "Europe", cost: "Medium", popularity: "★★★★☆" },
  { name: "Tokyo", country: "Japan", region: "Asia", cost: "High", popularity: "★★★★★" },
  { name: "Bali", country: "Indonesia", region: "Asia", cost: "Low", popularity: "★★★★☆" },
  { name: "New York", country: "USA", region: "America", cost: "High", popularity: "★★★★★" }
];

function loadCitySearch() {
  displayCities(cityDatabase);
}

function displayCities(cities) {
  const container = document.getElementById("cityResults");
  container.innerHTML = "";

  cities.forEach(city => {
    container.innerHTML += `
      <div class="city-card">
        <h3>${city.name}</h3>
        <p>🌐 Country: ${city.country}</p>
        <p>💰 Cost Index: ${city.cost}</p>
        <p>⭐ Popularity: ${city.popularity}</p>

        <button onclick="addCityToTrip('${city.name}')">
          ➕ Add to Trip
        </button>
      </div>
    `;
  });
}

function filterCities() {
  const search = citySearchInput.value.toLowerCase();
  const region = regionFilter.value;

  const filtered = cityDatabase.filter(city =>
    city.name.toLowerCase().includes(search) &&
    (region === "all" || city.region === region)
  );

  displayCities(filtered);
}

citySearchInput?.addEventListener("input", filterCities);

/* ADD CITY TO TRIP */
function addCityToTrip(cityName) {
  const tripId = localStorage.getItem("trip_id");
  if (!tripId) {
    alert("Please select a trip first.");
    return;
  }

  fetch(`${API}/stop`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      city: cityName,
      start_date: "",
      end_date: "",
      trip_id: tripId
    })
  })
  .then(() => {
    alert(`${cityName} added to trip`);
  });
}

/* ================= ACTIVITY SEARCH ================= */

const activityDatabase = [
  {
    name: "Eiffel Tower Visit",
    type: "Sightseeing",
    cost: "High",
    duration: "3-4",
    desc: "Explore Paris from the top of the Eiffel Tower.",
    img: "https://via.placeholder.com/300x180?text=Eiffel+Tower"
  },
  {
    name: "Street Food Tour",
    type: "Food",
    cost: "Medium",
    duration: "1-2",
    desc: "Taste authentic local street food.",
    img: "https://via.placeholder.com/300x180?text=Food+Tour"
  },
  {
    name: "Scuba Diving",
    type: "Adventure",
    cost: "High",
    duration: "5+",
    desc: "Experience underwater adventure.",
    img: "https://via.placeholder.com/300x180?text=Scuba+Diving"
  },
  {
    name: "City Walking Tour",
    type: "Sightseeing",
    cost: "Low",
    duration: "1-2",
    desc: "Guided walking tour through historic areas.",
    img: "https://via.placeholder.com/300x180?text=Walking+Tour"
  }
];

function loadActivitySearch() {
  displayActivities(activityDatabase);
}

function displayActivities(list) {
  const container = document.getElementById("activityResults");
  container.innerHTML = "";

  list.forEach(act => {
    container.innerHTML += `
      <div class="activity-card">
        <img src="${act.img}" alt="${act.name}">
        <h3>${act.name}</h3>
        <p>${act.desc}</p>
        <p>🎯 Type: ${act.type}</p>
        <p>💰 Cost: ${act.cost}</p>
        <p>⏱ Duration: ${act.duration} hrs</p>

        <div class="activity-actions">
          <button onclick="addActivityToStop('${act.name}', '${act.cost}')">
            ➕ Add
          </button>
          <button class="secondary" onclick="removeActivity('${act.name}')">
            ➖ Remove
          </button>
        </div>
      </div>
    `;
  });
}

function filterActivities() {
  const type = typeFilter.value;
  const cost = costFilter.value;
  const duration = durationFilter.value;

  const filtered = activityDatabase.filter(a =>
    (type === "all" || a.type === type) &&
    (cost === "all" || a.cost === cost) &&
    (duration === "all" || a.duration === duration)
  );

  displayActivities(filtered);
}

/* ADD ACTIVITY TO STOP */
function addActivityToStop(name, costLevel) {
  const stopId = localStorage.getItem("stop_id");
  if (!stopId) {
    alert("Select a city stop first.");
    return;
  }

  const costMap = { Low: 500, Medium: 1500, High: 3000 };

  fetch(`${API}/activity`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: name,
      cost: costMap[costLevel],
      stop_id: stopId
    })
  })
  .then(() => alert("Activity added to itinerary"));
}

/* REMOVE (UI LEVEL DEMO) */
function removeActivity(name) {
  alert(`Remove "${name}" from itinerary (demo)`);
}

/* ================= BUDGET & COST BREAKDOWN ================= */

function loadBudget() {
  const tripId = localStorage.getItem("trip_id");
  if (!tripId) {
    location.href = "my-trips.html";
    return;
  }

  fetch(`${API}/stops/${tripId}`)
    .then(res => res.json())
    .then(stops => {
      let activityCost = 0;
      let days = 0;
      let dailyCosts = [];

      const activityPromises = stops.map((stop, index) =>
        fetch(`${API}/activities/${stop.id}`)
          .then(res => res.json())
          .then(acts => {
            const dayCost = acts.reduce((sum, a) => sum + a.cost, 0);
            dailyCosts.push(dayCost);
            activityCost += dayCost;
            days += 1;
          })
      );

      Promise.all(activityPromises).then(() => {
        // Static estimates for demo (industry-acceptable)
        const transportCost = 8000;
        const stayCost = days * 3000;
        const mealsCost = days * 1000;

        const total =
          transportCost + stayCost + mealsCost + activityCost;

        document.getElementById("totalCost").innerText = `₹${total}`;
        document.getElementById("avgCost").innerText =
          `₹${Math.round(total / days)}`;

        renderCharts(
          transportCost,
          stayCost,
          mealsCost,
          activityCost,
          dailyCosts
        );

        showBudgetAlert(dailyCosts);
      });
    });
}

/* ALERTS */
function showBudgetAlert(dailyCosts) {
  const limit = 5000;
  const alertBox = document.getElementById("budgetAlert");

  if (dailyCosts.some(c => c > limit)) {
    alertBox.innerText =
      "⚠️ Warning: Some days exceed your ideal daily budget!";
  } else {
    alertBox.innerText =
      "✅ Your trip is within a healthy budget range.";
  }
}

/* CHARTS */
function renderCharts(transport, stay, meals, activities, dailyCosts) {
  new Chart(document.getElementById("pieChart"), {
    type: "pie",
    data: {
      labels: ["Transport", "Stay", "Meals", "Activities"],
      datasets: [{
        data: [transport, stay, meals, activities],
        backgroundColor: ["#ff7a18", "#ffb347", "#ffd6b3", "#ffa07a"]
      }]
    }
  });

  new Chart(document.getElementById("barChart"), {
    type: "bar",
    data: {
      labels: dailyCosts.map((_, i) => `Day ${i + 1}`),
      datasets: [{
        label: "Daily Cost (₹)",
        data: dailyCosts,
        backgroundColor: "#ff7a18"
      }]
    }
  });
}

/* ================= TRIP CALENDAR / TIMELINE ================= */

function loadCalendar() {
  const tripId = localStorage.getItem("trip_id");
  if (!tripId) {
    location.href = "my-trips.html";
    return;
  }

  fetch(`${API}/stops/${tripId}`)
    .then(res => res.json())
    .then(stops => {
      const container = document.getElementById("calendarTimeline");
      container.innerHTML = "";

      stops.forEach((stop, index) => {
        container.innerHTML += `
          <div class="calendar-day">
            <div class="calendar-day-header" onclick="toggleDay(${stop.id})">
              <h3>Day ${index + 1} – ${stop.city}</h3>
              <span>${stop.start} → ${stop.end}</span>
            </div>

            <div id="day-${stop.id}" class="calendar-day-body hidden">
              <div id="calendar-activities-${stop.id}" 
                   class="calendar-activities"></div>
            </div>
          </div>
        `;

        loadCalendarActivities(stop.id);
      });
    });
}

/* EXPAND / COLLAPSE DAY */
function toggleDay(stopId) {
  document.getElementById(`day-${stopId}`).classList.toggle("hidden");
}

/* LOAD ACTIVITIES */
function loadCalendarActivities(stopId) {
  fetch(`${API}/activities/${stopId}`)
    .then(res => res.json())
    .then(activities => {
      const container =
        document.getElementById(`calendar-activities-${stopId}`);
      container.innerHTML = "";

      activities.forEach(act => {
        container.innerHTML += `
          <div class="calendar-activity" draggable="true">
            <span>${act.name}</span>
            <strong>₹${act.cost}</strong>
            <button onclick="editActivity('${act.name}')">✏️</button>
          </div>
        `;
      });

      enableActivityDrag(container);
    });
}

/* DRAG TO REORDER */
function enableActivityDrag(container) {
  let dragged;

  container.querySelectorAll(".calendar-activity").forEach(item => {
    item.addEventListener("dragstart", () => dragged = item);
    item.addEventListener("dragover", e => e.preventDefault());
    item.addEventListener("drop", e => {
      e.preventDefault();
      if (dragged !== item) {
        container.insertBefore(dragged, item);
      }
    });
  });
}

/* QUICK EDIT (UI LEVEL) */
function editActivity(name) {
  const newName = prompt("Edit activity name:", name);
  if (newName) alert("Activity updated (demo)");
}

/* ================= PUBLIC ITINERARY ================= */

/*
 Public URL format:
 public-itinerary.html?trip=TRIP_ID
*/

function loadPublicItinerary() {
  const params = new URLSearchParams(window.location.search);
  const tripId = params.get("trip");

  if (!tripId) {
    alert("Invalid itinerary link");
    return;
  }

  fetch(`${API}/trip/${tripId}`)
    .then(res => res.json())
    .then(trip => {
      document.getElementById("publicTripName").innerText = trip.name;
      document.getElementById("publicTripDates").innerText =
        `${trip.start} → ${trip.end}`;
    });

  fetch(`${API}/stops/${tripId}`)
    .then(res => res.json())
    .then(stops => {
      const container = document.getElementById("publicItinerary");
      container.innerHTML = "";

      stops.forEach((stop, index) => {
        container.innerHTML += `
          <div class="public-day">
            <h3>Day ${index + 1} – ${stop.city}</h3>
            <div id="public-acts-${stop.id}"></div>
          </div>
        `;

        loadPublicActivities(stop.id);
      });
    });
}

function loadPublicActivities(stopId) {
  fetch(`${API}/activities/${stopId}`)
    .then(res => res.json())
    .then(activities => {
      const container =
        document.getElementById(`public-acts-${stopId}`);
      activities.forEach(a => {
        container.innerHTML += `
          <div class="public-activity">
            <span>${a.name}</span>
            <strong>₹${a.cost}</strong>
          </div>
        `;
      });
    });
}

/* COPY TRIP */
function copyTrip() {
  if (!localStorage.getItem("user_id")) {
    alert("Login required to copy this trip");
    return;
  }
  alert("Trip copied to your account (demo)");
}

/* SHARE TRIP */
function shareTrip() {
  const url = window.location.href;
  navigator.clipboard.writeText(url);
  alert("Public itinerary link copied!");
}

/* ================= USER PROFILE ================= */

function loadProfile() {
  const userId = localStorage.getItem("user_id");
  if (!userId) {
    location.href = "login.html";
    return;
  }

  fetch(`${API}/user/${userId}`)
    .then(res => res.json())
    .then(user => {
      profileName.value = user.name || "";
      profileEmail.value = user.email;
      profilePhoto.value = user.photo || "";
      language.value = user.language || "English";

      const list = document.getElementById("savedDestinations");
      list.innerHTML = "";
      (user.saved || []).forEach(c =>
        list.innerHTML += `<li>${c}</li>`
      );
    });
}

function updateProfile() {
  fetch(`${API}/user/${localStorage.getItem("user_id")}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: profileName.value,
      email: profileEmail.value,
      photo: profilePhoto.value,
      language: language.value
    })
  })
  .then(() => alert("Profile updated successfully"));
}

function deleteAccount() {
  if (!confirm("This will permanently delete your account. Continue?")) return;

  fetch(`${API}/user/${localStorage.getItem("user_id")}`, {
    method: "DELETE"
  })
  .then(() => {
    localStorage.clear();
    location.href = "login.html";
  });
}

/* ================= LOGOUT ================= */

function logout() {
    localStorage.removeItem("user_id");
    window.location.href = "login.html";
}

function deleteTrip(tripId) {
    if (!confirm("Are you sure you want to delete this trip?")) return;

    fetch(`${API}/trip/${tripId}`, {
        method: "DELETE"
    })
    .then(res => res.json())
    .then(() => {
        alert("Trip deleted");
        loadTrips(); // reload trips list
    })
    .catch(err => console.error(err));
}

function updateTrip() {
    const tripId = localStorage.getItem("edit_trip_id");

    fetch(`${API}/trip/${tripId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("name").value,
            start_date: document.getElementById("start").value,
            end_date: document.getElementById("end").value,
            description: document.getElementById("description").value
        })
    })
    .then(res => res.json())
    .then(() => {
        localStorage.removeItem("edit_trip_id");
        window.location.href = "my-trips.html";
    });
}

function editTrip(tripId) {
    localStorage.setItem("edit_trip_id", tripId);
    window.location.href = "edit-trip.html";
}

