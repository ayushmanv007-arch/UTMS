/**
 * admin.js
 * Admin Portal Controller
 * Features financial ledger with 30% driver commission accounting, driver application approvals,
 * and Student University UID whitelist management.
 */

function initAdminDashboard() {
  const user = requireAuth("admin");
  if (!user) return;

  renderAdminFinancialLedger();
  renderDriverCommissionTable();
  renderDriverApplicationsTable();
  renderWhitelistedUidsTable();
  renderRegisteredStudentsTable();
  renderAllRidesTable();
}

/**
 * 1. Financial Ledger & Revenue Overview
 */
function renderAdminFinancialLedger() {
  const drivers = getDrivers();
  const rides = getRides();
  const students = getStudents();

  // Calculate gross collected across all drivers
  const totalGrossRevenue = drivers.reduce((sum, d) => sum + (d.totalGrossEarnings || 0), 0);
  const totalAdminCommission = totalGrossRevenue * 0.30; // 30% Commission
  const totalDriverPayout = totalGrossRevenue * 0.70;     // 70% Driver Payout
  const totalCompletedRides = rides.filter(r => r.rideStatus === "Completed").length;

  document.getElementById("statTotalGrossRevenue").textContent = `₹${totalGrossRevenue.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  document.getElementById("statAdminCommission").textContent = `₹${totalAdminCommission.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  document.getElementById("statDriverPayouts").textContent = `₹${totalDriverPayout.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  document.getElementById("statCompletedRides").textContent = totalCompletedRides;
  document.getElementById("statTotalStudents").textContent = students.length;
  document.getElementById("statTotalDrivers").textContent = drivers.filter(d => d.status === "Approved").length;
}

/**
 * 2. Driver-by-Driver Earnings & 30% Commission Breakdown Table
 */
function renderDriverCommissionTable() {
  const tbody = document.getElementById("adminDriverCommissionTableBody");
  if (!tbody) return;

  const drivers = getDrivers();
  if (drivers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:1.5rem; color:#64748B;">No drivers registered yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = drivers.map(d => {
    const gross = d.totalGrossEarnings || 0;
    const adminCut = gross * 0.30;
    const driverNet = gross * 0.70;
    const isActive = d.status === "Approved";

    return `
      <tr>
        <td>
          <div style="display:flex; align-items:center; gap:0.6rem;">
            <img src="${d.photo}" class="avatar-sm" alt="Photo">
            <div>
              <strong>${d.name}</strong>
              <div style="font-size:0.75rem; color:#2563EB; font-weight:700;">${d.driverId}</div>
            </div>
          </div>
        </td>
        <td>
          ${d.cartNumber}
          <div style="font-size:0.75rem; color:${d.isOnline ? '#16A34A' : '#64748B'}; font-weight:600;">
            ● ${d.isOnline ? 'Online' : 'Offline'}
          </div>
        </td>
        <td>${d.totalRidesCount || 0}</td>
        <td><strong>₹${gross.toFixed(2)}</strong></td>
        <td><strong style="color:#DC2626;">₹${adminCut.toFixed(2)}</strong> <small>(30%)</small></td>
        <td><strong style="color:#16A34A;">₹${driverNet.toFixed(2)}</strong> <small>(70%)</small></td>
        <td>
          <button class="btn btn-sm ${isActive ? 'btn-secondary' : 'btn-success'}" onclick="handleToggleDriverStatus('${d.driverId}')">
            ${isActive ? 'Deactivate' : 'Activate'}
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function handleToggleDriverStatus(driverId) {
  const drivers = getDrivers();
  const driver = drivers.find(d => d.driverId === driverId);
  if (!driver) return;

  driver.status = driver.status === "Approved" ? "Deactivated" : "Approved";
  saveDrivers(drivers);
  alert(`Driver ${driverId} status changed to ${driver.status}.`);
  initAdminDashboard();
}

/**
 * 3. Driver Applications Review & Approval
 */
function renderDriverApplicationsTable() {
  const tbody = document.getElementById("adminDriverAppsTableBody");
  if (!tbody) return;

  const apps = getDriverApplications();
  if (apps.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:1.5rem; color:#64748B;">No driver applications currently pending.</td></tr>`;
    return;
  }

  tbody.innerHTML = apps.map(app => {
    const isPending = app.status === "Pending";
    return `
      <tr>
        <td><strong>${app.applicationId}</strong></td>
        <td>
          <strong>${app.name}</strong>
          <div style="font-size:0.75rem; color:#64748B;">📞 ${app.mobile}</div>
        </td>
        <td>
          ${app.cartNumber}
          <div style="font-size:0.75rem; color:#64748B;">Lic: ${app.licenseNumber}</div>
        </td>
        <td>${app.experience}</td>
        <td>${app.appliedDate}</td>
        <td><span class="badge ${isPending ? 'badge-pending' : (app.status === 'Approved' ? 'badge-active' : 'badge-rejected')}">${app.status}</span></td>
        <td>
          ${isPending ? `
            <div style="display:flex; gap:0.4rem;">
              <button class="btn btn-sm btn-success" onclick="handleApproveDriver('${app.applicationId}')">Approve</button>
              <button class="btn btn-sm btn-danger" onclick="handleRejectDriver('${app.applicationId}')">Reject</button>
            </div>
          ` : `<span style="font-size:0.8rem; color:#64748B;">Reviewed</span>`}
        </td>
      </tr>
    `;
  }).join("");
}

function handleApproveDriver(appId) {
  const apps = getDriverApplications();
  const app = apps.find(a => a.applicationId === appId);
  if (!app) return;

  const drivers = getDrivers();
  // Generate next sequential Driver ID, e.g. DRV1003
  const newDriverId = `DRV${1000 + drivers.length + 1}`;

  const newDriver = {
    driverId: newDriverId,
    name: app.name,
    mobile: app.mobile,
    email: app.email,
    password: app.password,
    role: "driver",
    cartNumber: app.cartNumber,
    cartType: app.cartType || "4-Seater Golf Cart",
    licenseNumber: app.licenseNumber,
    experience: app.experience,
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    status: "Approved",
    isOnline: true,
    totalGrossEarnings: 0.00,
    totalRidesCount: 0,
    todayRidesCount: 0,
    todayGrossEarnings: 0.00
  };

  drivers.push(newDriver);
  saveDrivers(drivers);

  app.status = "Approved";
  saveDriverApplications(apps);

  alert(`Driver Application ${appId} APPROVED! Unique Driver ID generated: ${newDriverId}`);
  initAdminDashboard();
}

function handleRejectDriver(appId) {
  const reason = prompt("Enter reason for rejecting driver application:", "Licence verification failed");
  if (reason === null) return;

  const apps = getDriverApplications();
  const app = apps.find(a => a.applicationId === appId);
  if (!app) return;

  app.status = "Rejected";
  app.remarks = reason;
  saveDriverApplications(apps);

  alert(`Application ${appId} marked as Rejected.`);
  initAdminDashboard();
}

/**
 * 4. University UID Whitelist Management
 */
function renderWhitelistedUidsTable() {
  const tbody = document.getElementById("adminWhitelistedUidsTableBody");
  if (!tbody) return;

  const uids = getWhitelistedUIDs();
  tbody.innerHTML = uids.map(u => `
    <tr>
      <td><strong style="font-family:monospace; color:#2563EB;">${u.uid}</strong></td>
      <td>${u.studentName}</td>
      <td>${u.department}</td>
      <td>
        <span class="badge ${u.isRegistered ? 'badge-active' : 'badge-pending'}">
          ${u.isRegistered ? 'Registered' : 'Available for Signup'}
        </span>
      </td>
      <td>
        ${!u.isRegistered ? `
          <button class="btn btn-sm btn-outline" onclick="handleRemoveWhitelistedUid('${u.uid}')">Remove</button>
        ` : `<span style="font-size:0.75rem; color:#64748B;">Active Account</span>`}
      </td>
    </tr>
  `).join("");
}

function handleAddAuthorizedUid(e) {
  e.preventDefault();
  const uid = document.getElementById("newAuthUid").value.trim();
  const name = document.getElementById("newAuthName").value.trim();
  const dept = document.getElementById("newAuthDept").value.trim();

  if (!uid || !name) {
    alert("Please provide both UID and Student Name.");
    return;
  }

  const uids = getWhitelistedUIDs();
  if (uids.some(u => u.uid === uid)) {
    alert(`UID ${uid} is already authorized in the university list.`);
    return;
  }

  uids.push({
    uid: uid,
    studentName: name,
    department: dept || "General",
    isRegistered: false
  });

  saveWhitelistedUIDs(uids);
  alert(`UID ${uid} successfully added to authorized student whitelist!`);
  e.target.reset();
  renderWhitelistedUidsTable();
}

function handleRemoveWhitelistedUid(uid) {
  if (!confirm(`Are you sure you want to remove authorized UID ${uid}?`)) return;
  let uids = getWhitelistedUIDs();
  uids = uids.filter(u => u.uid !== uid);
  saveWhitelistedUIDs(uids);
  renderWhitelistedUidsTable();
}

/**
 * 5. Registered Students List
 */
function renderRegisteredStudentsTable() {
  const tbody = document.getElementById("adminStudentsTableBody");
  if (!tbody) return;

  const students = getStudents();
  tbody.innerHTML = students.map(s => {
    const isActive = s.status === "Active";
    return `
      <tr>
        <td><strong>${s.uid}</strong></td>
        <td>
          <strong>${s.name}</strong>
          <div style="font-size:0.75rem; color:#64748B;">${s.email}</div>
        </td>
        <td>${s.department}</td>
        <td><strong>₹${s.walletBalance.toFixed(2)}</strong></td>
        <td><span class="badge ${isActive ? 'badge-active' : 'badge-rejected'}">${s.status}</span></td>
        <td>
          <button class="btn btn-sm ${isActive ? 'btn-secondary' : 'btn-success'}" onclick="handleToggleStudentStatus('${s.uid}')">
            ${isActive ? 'Deactivate' : 'Activate'}
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

function handleToggleStudentStatus(studentUid) {
  const students = getStudents();
  const student = students.find(s => s.uid === studentUid);
  if (!student) return;

  student.status = student.status === "Active" ? "Deactivated" : "Active";
  saveStudents(students);
  alert(`Student ${studentUid} status changed to ${student.status}.`);
  renderRegisteredStudentsTable();
}

/**
 * 6. All Rides Log
 */
function renderAllRidesTable() {
  const tbody = document.getElementById("adminAllRidesTableBody");
  if (!tbody) return;

  const rides = getRides();
  if (rides.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:1.5rem; color:#64748B;">No rides recorded yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = rides.map(r => `
    <tr>
      <td><strong>${r.rideId}</strong></td>
      <td>${r.studentName} (${r.studentUid})</td>
      <td>${r.driverName} (${r.driverId})</td>
      <td>₹${r.amount.toFixed(2)}</td>
      <td><span style="color:#DC2626; font-weight:700;">₹${r.adminCommission.toFixed(2)}</span></td>
      <td>${r.timestamp}</td>
      <td><span class="badge ${r.rideStatus === 'Completed' ? 'badge-active' : 'badge-pending'}">${r.rideStatus}</span></td>
    </tr>
  `).join("");
}
