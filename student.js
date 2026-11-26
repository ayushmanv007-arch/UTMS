/**
 * student.js
 * Student Dashboard & ₹20 Ride Payment Controller
 */

let currentSelectedDriver = null;

/**
 * Initialize Student Dashboard
 */
function initStudentDashboard() {
  const user = requireAuth("student");
  if (!user) return;

  // Refresh latest student record from localStorage
  const students = getStudents();
  const currentStudent = students.find(s => s.uid === user.uid) || user;

  // Header and user display
  const nameEl = document.getElementById("studentWelcomeName");
  if (nameEl) nameEl.textContent = currentStudent.name;

  const uidEl = document.getElementById("studentUidDisplay");
  if (uidEl) uidEl.textContent = currentStudent.uid;

  // Wallet Balance
  const walletEl = document.getElementById("studentWalletBalance");
  if (walletEl) {
    walletEl.textContent = `₹${currentStudent.walletBalance.toFixed(2)}`;
  }

  // Active Ride status check
  renderStudentActiveRide(currentStudent.uid);

  // Recent Rides
  renderStudentRecentRides(currentStudent.uid);

  // Recent Transactions
  renderStudentTransactions(currentStudent.uid);
}

/**
 * Check if the student has an ongoing ride (Payment Successful or Ride Started)
 */
function renderStudentActiveRide(studentUid) {
  const rides = getRides();
  const activeRide = rides.find(r => 
    r.studentUid === studentUid && 
    (r.rideStatus === "Payment Successful" || r.rideStatus === "Ride Started")
  );

  const container = document.getElementById("activeRideStatusContainer");
  if (!container) return;

  if (activeRide) {
    container.style.display = "block";
    let statusBadge = activeRide.rideStatus === "Ride Started" 
      ? `<span class="badge badge-active">🛺 RIDE IN PROGRESS</span>`
      : `<span class="badge badge-pending">⏳ PAYMENT CONFIRMED · READY TO BOARD</span>`;

    container.innerHTML = `
      <div class="active-ride-card">
        <div class="active-ride-header">
          <div>
            ${statusBadge}
            <h3 style="margin-top:0.35rem; color:#1E293B;">Ride ${activeRide.rideId}</h3>
          </div>
          <span style="font-family:monospace; font-weight:700; color:#2563EB;">Txn: ${activeRide.transactionId}</span>
        </div>
        <div class="active-ride-body">
          <div>
            <span class="meta-label">Driver</span>
            <strong>${activeRide.driverName} (${activeRide.driverId})</strong>
          </div>
          <div>
            <span class="meta-label">Cart</span>
            <strong>${activeRide.cartNumber}</strong>
          </div>
          <div>
            <span class="meta-label">Route</span>
            <strong>${activeRide.pickup} ➔ ${activeRide.drop}</strong>
          </div>
          <div>
            <span class="meta-label">Fare Paid</span>
            <strong style="color:#16A34A;">₹${activeRide.amount.toFixed(2)}</strong>
          </div>
        </div>
        <p style="font-size:0.8rem; color:#64748B; margin-top:0.6rem;">
          ${activeRide.rideStatus === "Ride Started" 
            ? "Your driver has started the journey. Sit back and enjoy the campus ride!" 
            : "Driver has received your payment and will start the ride shortly."}
        </p>
      </div>
    `;
  } else {
    container.style.display = "none";
  }
}

/**
 * Open the "Pay for a Ride" Modal / View
 */
function openPayRideModal() {
  currentSelectedDriver = null;
  const input = document.getElementById("modalDriverIdInput");
  if (input) input.value = "";
  
  const detailsBox = document.getElementById("driverDetailsPreview");
  if (detailsBox) detailsBox.style.display = "none";

  const modal = document.getElementById("payRideModal");
  if (modal) modal.classList.add("show");
}

function closePayRideModal() {
  const modal = document.getElementById("payRideModal");
  if (modal) modal.classList.remove("show");
}

/**
 * Lookup Driver by Driver ID (e.g. DRV1001)
 */
function handleLookupDriver() {
  const input = document.getElementById("modalDriverIdInput");
  const driverId = input ? input.value.trim() : "";
  const previewBox = document.getElementById("driverDetailsPreview");
  const payBtn = document.getElementById("confirmRidePayBtn");

  if (!driverId) {
    alert("Please enter a Driver ID (e.g. DRV1001).");
    return;
  }

  const driver = lookupDriver(driverId);
  if (!driver) {
    alert(`No driver found with ID "${driverId}". Please verify with the driver.`);
    if (previewBox) previewBox.style.display = "none";
    currentSelectedDriver = null;
    return;
  }

  if (driver.status !== "Approved") {
    alert(`Driver ${driver.name} is not currently approved for service.`);
    return;
  }

  if (!driver.isOnline) {
    alert(`Driver ${driver.name} is currently marked OFFLINE.`);
    return;
  }

  currentSelectedDriver = driver;

  // Display driver details preview
  if (previewBox) {
    previewBox.style.display = "block";
    previewBox.innerHTML = `
      <div class="driver-preview-card">
        <img src="${driver.photo}" class="driver-avatar-sm" alt="Driver Photo">
        <div style="flex:1;">
          <h4 style="margin:0; color:#1E293B;">${driver.name}</h4>
          <span style="font-size:0.8rem; font-weight:700; color:#2563EB;">${driver.driverId}</span>
          <div style="font-size:0.82rem; color:#475569; margin-top:0.25rem;">
            <div>🛺 <strong>Cart:</strong> ${driver.cartNumber}</div>
            <div>📋 <strong>Experience:</strong> ${driver.experience}</div>
            <div style="color:#16A34A; font-weight:600; margin-top:0.15rem;">● Online & Available</div>
          </div>
        </div>
      </div>
      <div class="fixed-fare-box">
        <span>Fixed Campus Fare:</span>
        <strong style="font-size:1.4rem; color:#1E293B;">₹20.00</strong>
      </div>
    `;
  }

  if (payBtn) payBtn.disabled = false;
}

/**
 * Confirm and Process ₹20 Ride Payment
 */
function handleConfirmRidePayment() {
  if (!currentSelectedDriver) {
    alert("Please search and verify a valid Driver ID first.");
    return;
  }

  const user = getCurrentUser();
  if (!user) return;

  const pickup = document.getElementById("ridePickupInput")?.value || "Current Location";
  const drop = document.getElementById("rideDropInput")?.value || "Campus Stop";

  const result = processRidePayment(user.uid, currentSelectedDriver.driverId, pickup, drop);

  if (!result.success) {
    alert(result.message);
    return;
  }

  alert(`Payment of ₹20.00 confirmed to ${currentSelectedDriver.name}! Your ride ID is ${result.ride.rideId}.`);
  closePayRideModal();
  initStudentDashboard();
}

/**
 * Quick Wallet Top-up Simulation
 */
function handleRechargeWallet(amount = 100) {
  const user = getCurrentUser();
  if (!user) return;

  const students = getStudents();
  const student = students.find(s => s.uid === user.uid);
  if (!student) return;

  student.walletBalance += amount;
  saveStudents(students);

  // Add transaction
  const transactions = getTransactions();
  transactions.unshift({
    transactionId: `TXN${1000 + transactions.length + 1}`,
    rideId: "N/A",
    studentUid: student.uid,
    studentName: student.name,
    driverId: "WALLET-RECHARGE",
    driverName: "Campus Wallet Gateway",
    fareAmount: amount,
    adminCut: 0,
    driverCut: 0,
    type: "Wallet Top-up",
    date: new Date().toLocaleString([], { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  });
  saveTransactions(transactions);

  addNotification(student.id, "Wallet Recharged (+₹" + amount + ")", `Your wallet balance is now ₹${student.walletBalance.toFixed(2)}.`, "💰");

  alert(`Wallet successfully recharged with ₹${amount}.00!`);
  initStudentDashboard();
}

/**
 * Render Student's Recent Rides
 */
function renderStudentRecentRides(studentUid) {
  const listEl = document.getElementById("studentRecentRidesList");
  if (!listEl) return;

  const rides = getRides().filter(r => r.studentUid === studentUid);
  if (rides.length === 0) {
    listEl.innerHTML = `<p class="empty-text">No rides taken yet. Click "Pay for a Ride" to take your first golf cart!</p>`;
    return;
  }

  listEl.innerHTML = rides.slice(0, 5).map(r => {
    let badgeClass = "badge-active";
    if (r.rideStatus === "Completed") badgeClass = "badge-active";
    else if (r.rideStatus === "Payment Successful") badgeClass = "badge-pending";
    else if (r.rideStatus === "Ride Started") badgeClass = "badge-in-progress";

    return `
      <div class="ride-history-item">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <strong>${r.pickup} ➔ ${r.drop}</strong>
            <div style="font-size:0.8rem; color:#64748B;">
              Driver: <strong>${r.driverName}</strong> (${r.driverId}) · Cart: ${r.cartNumber}
            </div>
          </div>
          <div style="text-align:right;">
            <strong style="color:#DC2626; font-size:1rem;">-₹${r.amount.toFixed(2)}</strong>
            <div style="font-size:0.75rem; color:#94A3B8;">${r.timestamp}</div>
          </div>
        </div>
        <div style="margin-top:0.4rem; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:0.75rem; color:#64748B;">ID: ${r.rideId}</span>
          <span class="badge ${badgeClass}">${r.rideStatus}</span>
        </div>
      </div>
    `;
  }).join("");
}

/**
 * Render Student Transactions
 */
function renderStudentTransactions(studentUid) {
  const listEl = document.getElementById("studentTransactionList");
  if (!listEl) return;

  const txns = getTransactions().filter(t => t.studentUid === studentUid);
  if (txns.length === 0) {
    listEl.innerHTML = `<p class="empty-text">No transaction records found.</p>`;
    return;
  }

  listEl.innerHTML = txns.slice(0, 6).map(t => {
    const isFare = t.type.includes("Fare");
    return `
      <div class="txn-row">
        <div>
          <strong>${t.type}</strong>
          <small style="display:block; color:#64748B;">Txn: ${t.transactionId} · ${t.date}</small>
        </div>
        <div style="font-weight:700; color:${isFare ? '#DC2626' : '#16A34A'};">
          ${isFare ? '-' : '+'}₹${t.fareAmount.toFixed(2)}
        </div>
      </div>
    `;
  }).join("");
}

