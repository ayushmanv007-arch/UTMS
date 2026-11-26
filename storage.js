/**
 * storage.js
 * Central Database for Campus Golf Cart Management System
 * Uses browser localStorage to persist Students, Drivers, Rides, Transactions, and Whitelisted UIDs.
 */

// 1. Authorized University UIDs (Admin can add/remove; only these UIDs can register as students)
const INITIAL_AUTHORIZED_UIDS = [
  { uid: "12345678", studentName: "Rahul Sharma", department: "Computer Science", isRegistered: true },
  { uid: "12345679", studentName: "Priya Patel", department: "Electronics Engg", isRegistered: false },
  { uid: "12345680", studentName: "Ananya Iyer", department: "Business School", isRegistered: false },
  { uid: "11223344", studentName: "Vikram Malhotra", department: "Mechanical Engg", isRegistered: false },
  { uid: "99887766", studentName: "Sneha Reddy", department: "Biotechnology", isRegistered: false }
];

// 2. Initial Students
const INITIAL_STUDENTS = [
  {
    id: "STU1001",
    uid: "12345678",
    name: "Rahul Sharma",
    email: "rahul@campus.edu",
    password: "123456",
    role: "student",
    department: "Computer Science",
    mobile: "+91 98765 43210",
    walletBalance: 500.00,
    status: "Active"
  }
];

// 3. Initial Drivers (Approved and Active)
const INITIAL_DRIVERS = [
  {
    driverId: "DRV1001",
    name: "Amit Kumar",
    mobile: "+91 98111 22233",
    email: "amit@driver.com",
    password: "driver123",
    role: "driver",
    cartNumber: "GC-04 (Blue Express)",
    cartType: "4-Seater Electric Golf Cart",
    licenseNumber: "DL-042019-8831",
    experience: "3 Years Campus Transit",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    status: "Approved",      // Approved | Pending | Rejected | Deactivated
    isOnline: true,          // Online/Offline switch
    totalGrossEarnings: 2400.00, // Total ₹20 fares collected
    totalRidesCount: 120,
    todayRidesCount: 10,
    todayGrossEarnings: 200.00
  },
  {
    driverId: "DRV1002",
    name: "Rajesh Singh",
    mobile: "+91 98222 33344",
    email: "rajesh@driver.com",
    password: "driver123",
    role: "driver",
    cartNumber: "GC-07 (Green Eco)",
    cartType: "6-Seater Electric Golf Cart",
    licenseNumber: "DL-072021-9944",
    experience: "2 Years Campus Transit",
    photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    status: "Approved",
    isOnline: true,
    totalGrossEarnings: 1600.00,
    totalRidesCount: 80,
    todayRidesCount: 6,
    todayGrossEarnings: 120.00
  }
];

// 4. Pending Driver Applications (For Admin approval demonstration)
const INITIAL_DRIVER_APPLICATIONS = [
  {
    applicationId: "DAPP-104",
    name: "Suresh Verma",
    mobile: "+91 98333 44455",
    email: "suresh@driver.com",
    password: "driver123",
    cartNumber: "GC-12 (Silver Cruiser)",
    cartType: "4-Seater Golf Cart",
    licenseNumber: "DL-092022-1102",
    experience: "4 Years Commercial Driving",
    govtIdNumber: "AADHAAR-8901-2234-9981",
    status: "Pending", // Pending | Approved | Rejected
    appliedDate: "2026-11-26",
    remarks: ""
  }
];

// 5. Initial Rides
const INITIAL_RIDES = [
  {
    rideId: "RIDE1001",
    studentId: "STU1001",
    studentUid: "12345678",
    studentName: "Rahul Sharma",
    driverId: "DRV1001",
    driverName: "Amit Kumar",
    cartNumber: "GC-04 (Blue Express)",
    pickup: "Central Library",
    drop: "Campus Main Gate",
    amount: 20.00,
    adminCommission: 6.00, // 30% of ₹20
    driverNet: 14.00,      // 70% of ₹20
    paymentStatus: "Paid", // Paid | Pending
    rideStatus: "Completed", // Payment Successful | Ride Started | Completed | Cancelled
    transactionId: "TXN1001",
    timestamp: "2026-11-26 10:30 AM"
  },
  {
    rideId: "RIDE1002",
    studentId: "STU1001",
    studentUid: "12345678",
    studentName: "Rahul Sharma",
    driverId: "DRV1002",
    driverName: "Rajesh Singh",
    cartNumber: "GC-07 (Green Eco)",
    pickup: "Hostel Block B",
    drop: "Food Court",
    amount: 20.00,
    adminCommission: 6.00,
    driverNet: 14.00,
    paymentStatus: "Paid",
    rideStatus: "Completed",
    transactionId: "TXN1002",
    timestamp: "2026-11-26 01:15 PM"
  }
];

// 6. Initial Transactions
const INITIAL_TRANSACTIONS = [
  {
    transactionId: "TXN1001",
    rideId: "RIDE1001",
    studentUid: "12345678",
    studentName: "Rahul Sharma",
    driverId: "DRV1001",
    driverName: "Amit Kumar",
    fareAmount: 20.00,
    adminCut: 6.00,  // 30%
    driverCut: 14.00, // 70%
    type: "Ride Fare",
    date: "2026-11-26 10:30 AM"
  },
  {
    transactionId: "TXN1002",
    rideId: "RIDE1002",
    studentUid: "12345678",
    studentName: "Rahul Sharma",
    driverId: "DRV1002",
    driverName: "Rajesh Singh",
    fareAmount: 20.00,
    adminCut: 6.00,
    driverCut: 14.00,
    type: "Ride Fare",
    date: "2026-11-26 01:15 PM"
  }
];

// 7. Initial Admin Credentials
const ADMIN_USER = {
  id: "ADM001",
  name: "Campus Transport Administrator",
  email: "admin@test.com",
  password: "admin123",
  role: "admin",
  department: "Fleet Operations & Transit Desk"
};

/**
 * Initialize storage with default data if empty
 */
function initStorage() {
  if (!localStorage.getItem("gc_whitelisted_uids")) {
    localStorage.setItem("gc_whitelisted_uids", JSON.stringify(INITIAL_AUTHORIZED_UIDS));
  }
  if (!localStorage.getItem("gc_students")) {
    localStorage.setItem("gc_students", JSON.stringify(INITIAL_STUDENTS));
  }
  if (!localStorage.getItem("gc_drivers")) {
    localStorage.setItem("gc_drivers", JSON.stringify(INITIAL_DRIVERS));
  }
  if (!localStorage.getItem("gc_driver_apps")) {
    localStorage.setItem("gc_driver_apps", JSON.stringify(INITIAL_DRIVER_APPLICATIONS));
  }
  if (!localStorage.getItem("gc_rides")) {
    localStorage.setItem("gc_rides", JSON.stringify(INITIAL_RIDES));
  }
  if (!localStorage.getItem("gc_transactions")) {
    localStorage.setItem("gc_transactions", JSON.stringify(INITIAL_TRANSACTIONS));
  }
  if (!localStorage.getItem("gc_notifications")) {
    localStorage.setItem("gc_notifications", JSON.stringify([]));
  }
}

// Storage Helpers
function getWhitelistedUIDs() {
  initStorage();
  return JSON.parse(localStorage.getItem("gc_whitelisted_uids")) || [];
}
function saveWhitelistedUIDs(data) {
  localStorage.setItem("gc_whitelisted_uids", JSON.stringify(data));
}

function getStudents() {
  initStorage();
  return JSON.parse(localStorage.getItem("gc_students")) || [];
}
function saveStudents(data) {
  localStorage.setItem("gc_students", JSON.stringify(data));
}

function getDrivers() {
  initStorage();
  return JSON.parse(localStorage.getItem("gc_drivers")) || [];
}
function saveDrivers(data) {
  localStorage.setItem("gc_drivers", JSON.stringify(data));
}

function getDriverApplications() {
  initStorage();
  return JSON.parse(localStorage.getItem("gc_driver_apps")) || [];
}
function saveDriverApplications(data) {
  localStorage.setItem("gc_driver_apps", JSON.stringify(data));
}

function getRides() {
  initStorage();
  return JSON.parse(localStorage.getItem("gc_rides")) || [];
}
function saveRides(data) {
  localStorage.setItem("gc_rides", JSON.stringify(data));
}

function getTransactions() {
  initStorage();
  return JSON.parse(localStorage.getItem("gc_transactions")) || [];
}
function saveTransactions(data) {
  localStorage.setItem("gc_transactions", JSON.stringify(data));
}

function getNotifications(recipientId) {
  initStorage();
  const all = JSON.parse(localStorage.getItem("gc_notifications")) || [];
  if (!recipientId) return all;
  return all.filter(n => n.recipientId === recipientId || n.recipientId === "all");
}
function addNotification(recipientId, title, message, icon = "🔔") {
  initStorage();
  const all = JSON.parse(localStorage.getItem("gc_notifications")) || [];
  const notif = {
    id: Date.now(),
    recipientId: recipientId,
    title: title,
    message: message,
    icon: icon,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    unread: true
  };
  all.unshift(notif);
  localStorage.setItem("gc_notifications", JSON.stringify(all));
}

// Auto-run initialization
initStorage();

