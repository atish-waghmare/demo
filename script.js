// Get all sections
const welcomeSection = document.getElementById("welcomeSection");
const registerSection = document.getElementById("registerSection");
const loginSection = document.getElementById("loginSection");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

// Safe storage: does not crash if storage is blocked or the data is damaged
let memoryUsers = [];

function getUsers() {
    try {
        const saved = JSON.parse(localStorage.getItem("attendXUsers"));
        return Array.isArray(saved) ? saved : memoryUsers;
    } catch (error) {
        return memoryUsers;
    }
}

function saveUsers(users) {
    memoryUsers = users;
    try {
        localStorage.setItem("attendXUsers", JSON.stringify(users));
    } catch (error) {
        console.warn("Storage unavailable; data lasts until the page is closed.");
    }
}

function showScreen(screen) {
    [welcomeSection, registerSection, loginSection].forEach(
        section => section.classList.toggle("hidden", section !== screen)
    );
}

// Show welcome page
function showWelcome() {
    showScreen(welcomeSection);
}

// Show registration page
function showRegister(role) {
    registerForm.reset(); // clear details typed for the other role
    showScreen(registerSection);

    document.getElementById("userRole").value = role;
    document.getElementById("registerTitle").textContent =
        role === "student" ? "Student Registration" : "Teacher Registration";

    document.getElementById("studentFields").classList.toggle("hidden", role !== "student");
    document.getElementById("teacherFields").classList.toggle("hidden", role !== "teacher");

    document.getElementById("rollNumber").required = role === "student";
    document.getElementById("studentDepartment").required = role === "student";
    document.getElementById("teacherId").required = role === "teacher";
    document.getElementById("teacherDepartment").required = role === "teacher";
}

// Show login page
function showLogin() {
    showScreen(loginSection);
}

// Save registration (temporary browser storage for UI demonstration)
registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const value = id => document.getElementById(id).value.trim();
    const role = document.getElementById("userRole").value;

    const user = {
        name: value("fullName"),
        role: role,
        email: value("registerEmail"),
        password: document.getElementById("registerPassword").value
    };

    if (role === "student") {
        user.rollNumber = value("rollNumber");
        user.department = value("studentDepartment");
    } else {
        user.teacherId = value("teacherId");
        user.department = value("teacherDepartment");
    }

    const users = getUsers();

    if (users.some(u => u.email.toLowerCase() === user.email.toLowerCase())) {
        alert("This email is already registered. Please login.");
        document.getElementById("loginEmail").value = user.email;
        showLogin();
        return;
    }

    const idKey = role === "student" ? "rollNumber" : "teacherId";
    if (users.some(u => u.role === role && String(u[idKey]).toLowerCase() === user[idKey].toLowerCase())) {
        alert((role === "student" ? "This roll number" : "This teacher ID") + " is already registered.");
        return;
    }

    saveUsers([...users, user]);
    alert("Registration successful! Please login.");

    registerForm.reset();
    document.getElementById("loginEmail").value = user.email;
    showLogin();
});

// Login functionality (temporary UI demonstration)
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    const user = getUsers().find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (!user) {
        alert("Invalid email or password. Please try again.");
        return;
    }

    // Do not keep the password in the logged-in record
    const { password: _, ...safeUser } = user;
    try {
        localStorage.setItem("attendXLoggedInUser", JSON.stringify(safeUser));
    } catch (error) {
        console.warn("Storage unavailable.");
    }

    alert("Welcome to AttendX, " + user.name + "!");
    loginForm.reset();

    // Dashboard will be connected in the next development step
});
