/**
 * driver.js
 * Driver Dashboard & Ride Lifecycle Controller
 * Features 30% admin commission accounting and live ride controls (Start / Complete).
 */

function initDriverDashboard() {
  const user = requireAuth("driver");
  if (!user) return;

  const drivers = getDrivers();
  const driver = drivers.find(d => d.driverId === user.driverId) || user;

  // Driver details display
  const nameEl = document.getElementById("driverNameDisplay");
  if (nameEl) nameEl.textContent = driver.name;

  const idEl = document.getElementById("driverIdBadge");
  if (idEl) idEl.textContent = driver.driverId;

  const cartEl = document.getElementById("driverCartDisplay");
  if (cartEl) cartEl.textContent = driver.cartNumber;

  // Online / Offline toggle
  const onlineToggle = document.getElementById("driverOnlineToggle");
  if (onlineToggle) {
    onlineToggle.checked = driver.isOnline;
    updateOnlineStatusLabel(driver.isOnline);
  }

  // Earnings calculations (with 30% Admin Cut and 70% Driver Payout)
  const gross = driver.totalGrossEarnings || 0;
  const adminCommission = gross * 0.30;
  const driverNet = gross * 0.70;

  const grossEl = document.getElementById("driverTotalGross");
  if (grossEl) grossEl.textContent = `₹${gross.toFixed(2)}`;

  const todayGrossEl = document.getElementById("driverTodayGross");
  if (todayGrossEl) todayGrossEl.textContent = `₹${(driver.todayGrossEarnings || 0).toFixed(2)}`;

  const adminCutEl = document.getElementById("driverAdminCut");
  if (adminCutEl) adminCutEl.textContent = `₹${adminCommission.toFixed(2)}`;

  const netPayoutEl = document.getElementById("driverNetPayout");
  if (netPayoutEl) netPayoutEl.textContent = `₹${driverNet.toFixed(2)}`;

  const completedRidesEl = document.getElementById("driverTotalRides");
  if (completedRidesEl) completedRidesEl.textContent = driver.totalRidesCount || 0;

  const todayRidesEl = document.getElementById("driverTodayRides");
  if (todayRidesEl) todayRidesEl.textContent = driver.todayRidesCount || 0;

  // Live Current Ride / Payment Notification
  renderDriverActiveRide(driver.driverId);

  // Driver Ride History
  renderDriverRideHistory(driver.driverId);
}

/**
 * Toggle Driver Online/Offline status
 */
function handleToggleOnline() {
  const user = getCurrentUser();
  if (!user) return;

  const drivers = getDrivers();
  const driver = drivers.find(d => d.driverId === user.driverId);
  if (!driver) return;

  const toggle = document.getElementById("driverOnlineToggle");
  driver.isOnline = toggle.checked;
  saveDrivers(drivers);

  // Update session
  user.isOnline = driver.isOnline;
  localStorage.setItem("gc_current_user", JSON.stringify(user));

  updateOnlineStatusLabel(driver.isOnline);
  alert(`Status updated: You are now ${driver.isOnline ? "ONLINE (Ready for rides)" : "OFFLINE"}`);
}

function updateOnlineStatusLabel(isOnline) {
  const label = document.getElementById("driverOnlineLabel");
  if (label) {
    label.textContent = isOnline ? "Active & Available" : "Offline";
    label.style.color = isOnline ? "#16A34A" : "#64748B";
  }
}

/**
 * Display active paid ride waiting to start or currently in progress
 */
function renderDriverActiveRide(driverId) {
  const rides = getRides();
  const activeRide = rides.find(r => 
    r.driverId === driverId && 
    (r.rideStatus === "Payment Successful" || r.rideStatus === "Ride Started")
  );

  const container = document.getElementById("driverCurrentRideContainer");
  if (!container) return;

  if (activeRide) {
    const isPaymentConfirmed = activeRide.rideStatus === "Payment Successful";
    const isStarted = activeRide.rideStatus === "Ride Started";

    container.innerHTML = `
      <div class="card driver-active-card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
          <div>
            <span class="badge ${isStarted ? 'badge-active' : 'badge-pending'}">
              ${isStarted ? '🛺 RIDE IN PROGRESS' : '🔔 PAYMENT CONFIRMED (₹20)'}
            </span>
            <h3 style="margin-top:0.35rem; color:#1E293B;">Ride ${activeRide.rideId}</h3>
          </div>
          <span style="font-family:monospace; font-weight:700; color:#2563EB;">Txn: ${activeRide.transactionId}</span>
        </div>

        <div class="active-ride-grid">
          <div>
            <span class="meta-label">Passenger</span>
            <strong>${activeRide.studentName} (UID: ${activeRide.studentUid})</strong>
          </div>
          <div>
            <span class="meta-label">Pickup ➔ Destination</span>
            <strong>${activeRide.pickup} ➔ ${activeRide.drop}</strong>
          </div>
          <div>
            <span class="meta-label">Fare Received</span>
            <strong style="color:#16A34A;">₹${activeRide.amount.toFixed(2)}</strong>
          </div>
          <div>
            <span class="meta-label">Your Share (70%)</span>
            <strong style="color:#2563EB;">₹${activeRide.driverNet.toFixed(2)}</strong> <small style="color:#64748B;">(Admin 30%: ₹${activeRide.adminCommission.toFixed(2)})</small>
          </div>
        </div>

        <div style="margin-top:1.2rem; display:flex; gap:0.75rem;">
          ${isPaymentConfirmed ? `
            <button class="btn btn-primary" onclick="handleStartRide('${activeRide.rideId}')" style="flex:1;">
              ▶️ Start Ride
            </button>
          ` : `
            <button class="btn btn-success" onclick="handleCompleteRide('${activeRide.rideId}')" style="flex:1;">
              🏁 Complete Ride
            </button>
          `}
        </div>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="empty-state-box">
        <div style="font-size:2rem; margin-bottom:0.4rem;">🛺</div>
        <h4 style="color:#1E293B;">No Active Ride</h4>
        <p style="color:#64748B; font-size:0.9rem;">
          Students boarding your cart can enter your Driver ID <strong>${driverId}</strong> to pay ₹20. New rides will appear here automatically.
        </p>
      </div>
    `;
  }
}

function handleStartRide(rideId) {
  const result = startRide(rideId);
  if (!result.success) {
    alert(result.message);
    return;
  }
  alert(`Ride ${rideId} started! Drive safely.`);
  initDriverDashboard();
}

function handleCompleteRide(rideId) {
  const result = completeRide(rideId);
  if (!result.success) {
    alert(result.message);
    return;
  }
  alert(`Ride ${rideId} completed successfully! Earnings updated.`);
  initDriverDashboard();
}

/**
 * Render Driver's Completed Ride History
 */
function renderDriverRideHistory(driverId) {
  const tbody = document.getElementById("driverRideHistoryTableBody");
  if (!tbody) return;

  const rides = getRides().filter(r => r.driverId === driverId);
  if (rides.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:1.5rem; color:#64748B;">No rides recorded yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = rides.map(r => `
    <tr>
      <td><strong>${r.rideId}</strong></td>
      <td>
        <strong>${r.studentName}</strong>
        <div style="font-size:0.75rem; color:#64748B;">UID: ${r.studentUid}</div>
      </td>
      <td>${r.pickup} ➔ ${r.drop}</td>
      <td>₹${r.amount.toFixed(2)}</td>
      <td>
        <strong style="color:#2563EB;">₹${r.driverNet.toFixed(2)}</strong>
        <div style="font-size:0.75rem; color:#DC2626;">-₹${r.adminCommission.toFixed(2)} (30% Admin)</div>
      </td>
      <td><span class="badge ${r.rideStatus === 'Completed' ? 'badge-active' : 'badge-pending'}">${r.rideStatus}</span></td>
    </tr>
  `).join("");
}
