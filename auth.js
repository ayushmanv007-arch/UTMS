/**
 * auth.js
 * Multi-Role Authentication & Whitelist Verification for Campus Golf Cart System
 */

/**
 * Universal Login for Student, Driver, and Admin
 */
function login(identifier, password, selectedRole) {
  const cleanId = (identifier || "").trim().toLowerCase();
  const cleanPass = (password || "").trim();

  // 1. Check Admin
  if (selectedRole === "admin" || !selectedRole) {
    if (cleanId === ADMIN_USER.email.toLowerCase() && cleanPass === ADMIN_USER.password) {
      const sessionUser = { ...ADMIN_USER };
      localStorage.setItem("gc_current_user", JSON.stringify(sessionUser));
      return { success: true, role: "admin", user: sessionUser };
    }
  }

  // 2. Check Driver
  if (selectedRole === "driver" || !selectedRole) {
    const drivers = getDrivers();
    const driver = drivers.find(d => 
      (d.driverId.toLowerCase() === cleanId || d.email.toLowerCase() === cleanId) &&
      d.password === cleanPass
    );

    if (driver) {
      if (driver.status !== "Approved") {
        return { success: false, message: `Driver account is ${driver.status}. Please contact Transport Admin.` };
      }
      localStorage.setItem("gc_current_user", JSON.stringify(driver));
      return { success: true, role: "driver", user: driver };
    }
  }

  // 3. Check Student
  if (selectedRole === "student" || !selectedRole) {
    const students = getStudents();
    const student = students.find(s => 
      (s.uid.toLowerCase() === cleanId || s.email.toLowerCase() === cleanId) &&
      s.password === cleanPass
    );

    if (student) {
      if (student.status !== "Active") {
        return { success: false, message: "Student account has been deactivated by Transport Admin." };
      }
      localStorage.setItem("gc_current_user", JSON.stringify(student));
      return { success: true, role: "student", user: student };
    }
  }

  return { success: false, message: "Invalid credentials. Please verify your ID/Email and password." };
}

/**
 * Register Student with University UID Whitelist check
 */
function registerStudent(uid, name, email, password, department, mobile) {
  const cleanUid = (uid || "").trim();
  const whitelistedList = getWhitelistedUIDs();

  // Rule: Check if UID exists in Admin authorized whitelist
  const matchedWhitelist = whitelistedList.find(w => w.uid === cleanUid);
  if (!matchedWhitelist) {
    return { 
      success: false, 
      message: `UID "${cleanUid}" is not in the university authorized student list. Please contact the Transport Admin office.` 
    };
  }

  // Rule: Check if already registered
  const students = getStudents();
  const alreadyRegistered = students.find(s => s.uid === cleanUid);
  if (alreadyRegistered || matchedWhitelist.isRegistered) {
    return { 
      success: false, 
      message: `UID "${cleanUid}" is already registered. Please go to the login page.` 
    };
  }

  // Create new student with initial welcome wallet balance of ₹500
  const newStudent = {
    id: `STU${1000 + students.length + 1}`,
    uid: cleanUid,
    name: name || matchedWhitelist.studentName,
    email: email.trim().toLowerCase(),
    password: password,
    role: "student",
    department: department || matchedWhitelist.department || "General",
    mobile: mobile || "+91 98765 00000",
    walletBalance: 500.00,
    status: "Active"
  };

  students.push(newStudent);
  saveStudents(students);

  // Update whitelist status
  matchedWhitelist.isRegistered = true;
  saveWhitelistedUIDs(whitelistedList);

  addNotification(newStudent.id, "Welcome to Campus Transit", "Your account is active with ₹500.00 starter wallet balance. Enjoy your rides!");

  return { success: true, user: newStudent };
}

/**
 * Register Driver Application (Awaiting Admin Review)
 */
function applyForDriver(data) {
  const apps = getDriverApplications();
  const newAppId = `DAPP-${100 + apps.length + 1}`;

  const newApp = {
    applicationId: newAppId,
    name: data.name,
    mobile: data.mobile,
    email: data.email.trim().toLowerCase(),
    password: data.password,
    cartNumber: data.cartNumber,
    cartType: data.cartType || "4-Seater Golf Cart",
    licenseNumber: data.licenseNumber,
    experience: data.experience || "1 Year Campus Driving",
    govtIdNumber: data.govtIdNumber || "Aadhaar / Driving Card",
    status: "Pending",
    appliedDate: new Date().toISOString().split("T")[0],
    remarks: ""
  };

  apps.push(newApp);
  saveDriverApplications(apps);

  return { success: true, applicationId: newAppId };
}

/**
 * Current User Session Management
 */
function getCurrentUser() {
  const userStr = localStorage.getItem("gc_current_user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch (e) {
    return null;
  }
}

function logout() {
  localStorage.removeItem("gc_current_user");
  const isInPages = window.location.pathname.includes("/pages/");
  window.location.href = isInPages ? "../index.html" : "index.html";
}

function requireAuth(allowedRole) {
  const user = getCurrentUser();
  const isInPages = window.location.pathname.includes("/pages/");
  const loginUrl = isInPages ? "../index.html" : "index.html";

  if (!user) {
    window.location.href = loginUrl;
    return null;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect to correct dashboard
    if (user.role === "admin") {
      window.location.href = isInPages ? "admin-dashboard.html" : "pages/admin-dashboard.html";
    } else if (user.role === "driver") {
      window.location.href = isInPages ? "driver-dashboard.html" : "pages/driver-dashboard.html";
    } else {
      window.location.href = isInPages ? "student-dashboard.html" : "pages/student-dashboard.html";
    }
    return null;
  }

  updateCommonHeaderInfo(user);
  return user;
}

function updateCommonHeaderInfo(user) {
  const nameEls = document.querySelectorAll(".profile-name");
  nameEls.forEach(el => el.textContent = user.name);

  const subEls = document.querySelectorAll(".profile-sub");
  subEls.forEach(el => {
    if (user.role === "student") el.textContent = `UID: ${user.uid}`;
    else if (user.role === "driver") el.textContent = `Driver ID: ${user.driverId}`;
    else el.textContent = "Fleet Admin";
  });
}

