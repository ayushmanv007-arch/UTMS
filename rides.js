/**
 * rides.js
 * Ride lifecycle and financial accounting for Campus Golf Cart System
 * Enforces fixed ₹20 fare, 30% admin commission, and unique transaction IDs.
 */

const FIXED_RIDE_FARE = 20.00;
const ADMIN_COMMISSION_RATE = 0.30; // 30% to admin
const DRIVER_SHARE_RATE = 0.70;     // 70% to driver

/**
 * Find driver by ID (e.g. DRV1001)
 */
function lookupDriver(driverId) {
  const cleanId = (driverId || "").trim().toUpperCase();
  const drivers = getDrivers();
  const driver = drivers.find(d => d.driverId.toUpperCase() === cleanId);
  return driver || null;
}

/**
 * Process Ride Payment of ₹20 from Student to Driver
 */
function processRidePayment(studentUid, driverId, pickupLocation, dropLocation) {
  const students = getStudents();
  const student = students.find(s => s.uid === studentUid);
  if (!student) {
    return { success: false, message: "Student account not found." };
  }

  // Check wallet balance
  if (student.walletBalance < FIXED_RIDE_FARE) {
    return { 
      success: false, 
      message: `Insufficient wallet balance (₹${student.walletBalance.toFixed(2)}). Ride costs ₹20. Please recharge your wallet.` 
    };
  }

  const drivers = getDrivers();
  const driver = drivers.find(d => d.driverId.toUpperCase() === driverId.toUpperCase());
  if (!driver) {
    return { success: false, message: `Driver ID "${driverId}" not found.` };
  }

  if (driver.status !== "Approved") {
    return { success: false, message: "This driver is not currently authorized." };
  }

  if (!driver.isOnline) {
    return { success: false, message: "This driver is currently offline." };
  }

  // 1. Calculate financials: ₹20 fare, ₹6 admin (30%), ₹14 driver (70%)
  const fare = FIXED_RIDE_FARE;
  const adminCommission = fare * ADMIN_COMMISSION_RATE; // ₹6.00
  const driverNet = fare * DRIVER_SHARE_RATE;           // ₹14.00

  // 2. Generate unique IDs
  const rides = getRides();
  const newRideId = `RIDE${1000 + rides.length + 1}`;
  const transactions = getTransactions();
  const newTxnId = `TXN${1000 + transactions.length + 1}`;
  const nowStr = new Date().toLocaleString([], { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });

  // 3. Deduct from Student Wallet
  student.walletBalance -= fare;
  saveStudents(students);

  // 4. Update Driver Earnings
  driver.totalGrossEarnings = (driver.totalGrossEarnings || 0) + fare;
  driver.todayGrossEarnings = (driver.todayGrossEarnings || 0) + fare;
  driver.totalRidesCount = (driver.totalRidesCount || 0) + 1;
  driver.todayRidesCount = (driver.todayRidesCount || 0) + 1;
  saveDrivers(drivers);

  // 5. Create Ride Record
  const newRide = {
    rideId: newRideId,
    studentId: student.id,
    studentUid: student.uid,
    studentName: student.name,
    driverId: driver.driverId,
    driverName: driver.name,
    cartNumber: driver.cartNumber,
    pickup: pickupLocation || "Campus Stop",
    drop: dropLocation || "Destination",
    amount: fare,
    adminCommission: adminCommission,
    driverNet: driverNet,
    paymentStatus: "Paid",
    rideStatus: "Payment Successful", // Rule: starts at Payment Successful
    transactionId: newTxnId,
    timestamp: nowStr
  };
  rides.unshift(newRide);
  saveRides(rides);

  // 6. Create Transaction Record
  const newTxn = {
    transactionId: newTxnId,
    rideId: newRideId,
    studentUid: student.uid,
    studentName: student.name,
    driverId: driver.driverId,
    driverName: driver.name,
    fareAmount: fare,
    adminCut: adminCommission,
    driverCut: driverNet,
    type: "Golf Cart Ride Fare",
    date: nowStr
  };
  transactions.unshift(newTxn);
  saveTransactions(transactions);

  // 7. Send Notifications to both Student and Driver
  addNotification(
    student.id,
    "Payment Confirmed (-₹20)",
    `Paid ₹20.00 to ${driver.name} (${driver.cartNumber}). Txn: ${newTxnId}`,
    "💳"
  );
  addNotification(
    driver.driverId,
    "New Payment Received (+₹20)",
    `Student ${student.name} (UID: ${student.uid}) paid ₹20.00. Ready to start!`,
    "🔔"
  );

  return { 
    success: true, 
    ride: newRide, 
    transaction: newTxn,
    remainingBalance: student.walletBalance 
  };
}

/**
 * Driver updates ride status: "Ride Started"
 */
function startRide(rideId) {
  const rides = getRides();
  const ride = rides.find(r => r.rideId === rideId);
  if (!ride) return { success: false, message: "Ride not found." };

  if (ride.rideStatus !== "Payment Successful") {
    return { success: false, message: `Cannot start ride with status: ${ride.rideStatus}` };
  }

  ride.rideStatus = "Ride Started";
  saveRides(rides);

  addNotification(
    ride.studentId,
    "Journey Started 🛺",
    `Your golf cart ride with ${ride.driverName} has started.`,
    "🛺"
  );

  return { success: true, ride: ride };
}

/**
 * Driver completes ride: "Completed"
 */
function completeRide(rideId) {
  const rides = getRides();
  const ride = rides.find(r => r.rideId === rideId);
  if (!ride) return { success: false, message: "Ride not found." };

  if (ride.rideStatus !== "Ride Started") {
    return { success: false, message: "Ride must be started before it can be completed." };
  }

  ride.rideStatus = "Completed";
  saveRides(rides);

  addNotification(
    ride.studentId,
    "Ride Completed ✅",
    `You have arrived at your destination with ${ride.driverName}. Thank you!`,
    "✅"
  );

  return { success: true, ride: ride };
}
