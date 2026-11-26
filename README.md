# 🛺 Campus Golf Cart Transit & Revenue Management System

A campus electric golf cart transit application with **simulated wallet payments (fixed ₹20 fare)**, **30% driver commission revenue sharing for the Admin**, and **University Student UID Whitelist registration**.

Built with clean, human-readable **HTML5, CSS3, and modern Vanilla JavaScript** (Zero external dependencies).

---

## 🌟 The 3 Integrated Portals

### 1. 🎓 Student App & Dashboard (`pages/student-dashboard.html`)
- **University UID Restricted Signup**: Students can only register if their University UID was pre-authorized by the Transport Admin.
- **Ride Wallet**: Initial ₹500 welcome credit with instant top-up simulation (+₹100, +₹200).
- **Pay for a Ride (Fixed ₹20 Fare)**:
  1. Student boards any available campus golf cart (no advance booking required).
  2. Student asks driver for their **Driver ID** (e.g. `DRV1001` or `DRV1002`).
  3. Student enters Driver ID in their app.
  4. System verifies driver is approved and online, showing driver's photo, name, and cart number.
  5. Student confirms ₹20 payment.
  6. ₹20 is deducted from student's wallet, driver receives instant payment notification, and unique transaction ID is created.
- **Active Ride Tracker**: Live status updates from `Payment Confirmed` ➔ `Ride in Progress` ➔ `Completed`.
- **Ride & Transaction History**: Real-time audit logs of trips taken and debits.

---

### 2. 🛺 Driver Console & App (`pages/driver-dashboard.html`)
- **Driver Application**: Register with driver license, cart identification, and experience for admin review.
- **Online / Offline Toggle**: Drivers can switch their status to indicate live availability.
- **Earnings & 30% Admin Commission System**:
  - Displays **Gross Fares Collected** (₹20 per passenger).
  - Displays **Admin Commission (30%)** (e.g. ₹6 per ride) remitted for fleet maintenance.
  - Displays **Driver Net Payout (70%)** (e.g. ₹14 per ride).
- **Live Ride Controls**:
  - Receives live notification when a passenger pays ₹20 with student name & UID.
  - **Start Ride**: Driver confirms payment and starts trip.
  - **Complete Ride**: Driver arrives at destination and marks trip completed.
- **Completed Trips Log**: Detailed breakdown of each ride's gross fare, 30% admin cut, and 70% net payout.

---

### 3. 🛡️ Admin Portal (`pages/admin-dashboard.html`)
- **Fleet Revenue & 30% Commission Ledger**:
  - Master summary: Total Campus Fares Collected, **Total Admin Revenue (30%)**, and Total Driver Payouts (70%).
  - **Driver-by-Driver Ledger**: Granular breakdown of each driver's total rides, gross earnings, 30% admin fee, 70% driver payout, and account activation/deactivation controls.
- **Driver Applications Review**:
  - Review pending driver applications.
  - **Approve**: Automatically assigns the next sequential Driver ID (e.g. `DRV1003`) and activates the account.
  - **Reject**: Declines with custom reason.
- **Student University UID Whitelist**:
  - Add or remove authorized student UIDs.
  - Controls who is allowed to create a student account.
- **Master Ride & Transaction Log**: Central audit of every ride across campus.

---

## 🔑 Demo Accounts (Click-to-autofill on Login Screen)

| Role | Identifier / Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **🎓 Student** | `12345678` (or `rahul@campus.edu`) | `123456` | Rahul Sharma (CSE) · ₹500 Wallet Balance |
| **🛺 Driver** | `DRV1001` (or `amit@driver.com`) | `driver123` | Amit Kumar · Cart #GC-04 |
| **🛺 Driver 2**| `DRV1002` (or `rajesh@driver.com`) | `driver123` | Rajesh Singh · Cart #GC-07 |
| **🛡️ Admin** | `admin@test.com` | `admin123` | Fleet Operations Admin Desk |

*Authorized UIDs available for new student registration:* `12345679` (Priya Patel), `12345680` (Ananya Iyer).

---

## 📁 Project Structure

```
transport system/
├── index.html                   # Universal login page with role switcher & demo quick-fill
├── css/
│   └── style.css                # Mobile-first light university design (Primary #2563EB, bg #F5F7FB)
├── js/
│   ├── storage.js               # Central localStorage database with initial seed data
│   ├── auth.js                  # Multi-role authentication & UID whitelist validation
│   ├── rides.js                 # Fixed ₹20 fare logic, 30% commission, and ride state machine
│   ├── student.js               # Student wallet, Driver ID lookup & ride payment
│   ├── driver.js                # Driver console, online switch, 30% commission & ride controls
│   └── admin.js                 # Admin financial ledger, 30% revenue breakdown & approvals
├── pages/
│   ├── student-dashboard.html   # Student app: wallet, pay for ride, active ride banner
│   ├── student-register.html    # Student registration (verifies UID against authorized list)
│   ├── driver-dashboard.html    # Driver app: live earnings, 30% cut, start/complete ride
│   ├── driver-register.html     # Driver application form
│   ├── admin-dashboard.html     # Admin dashboard: 30% ledger, drivers, UID whitelist
│   └── ride-history.html        # Comprehensive ride audit log
└── README.md                    # Documentation and setup instructions
```

---

## 🚀 How to Run

1. Open **`index.html`** in any web browser (Chrome, Edge, Firefox, Safari).
2. Choose a role tab (Student, Driver, or Admin), click a demo quick-fill button, and log in!
