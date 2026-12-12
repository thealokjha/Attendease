
// =====================================
// ATTENDEASE - INPUT VALIDATION
// =====================================

const TARGET = 75;

// Get HTML elements
const totalClassesInput = document.getElementById("totalClasses");
const attendedClassesInput = document.getElementById("attendedClasses");
const calculateBtn = document.getElementById("calculateBtn");

const errorMessage = document.getElementById("errorMessage");
const result = document.getElementById("result");

// =====================================
// VALIDATION FUNCTION
// =====================================

function validateInputs() {

    const totalValue = totalClassesInput.value.trim();
    const attendedValue = attendedClassesInput.value.trim();

    // Check empty fields
    if (totalValue === "" || attendedValue === "") {
        return "Please fill in both fields.";
    }

    const total = Number(totalValue);
    const attended = Number(attendedValue);

    // Check valid numbers
    if (!Number.isFinite(total) || !Number.isFinite(attended)) {
        return "Please enter valid numbers.";
    }

    // Check negative numbers
    if (total < 0 || attended < 0) {
        return "Negative numbers are not allowed.";
    }

    // Check decimal numbers
    if (!Number.isInteger(total) || !Number.isInteger(attended)) {
        return "Please enter whole numbers only.";
    }

    // Check zero total classes
    if (total === 0) {
        return "Total classes must be at least 1.";
    }

    // Check attended classes
    if (attended > total) {
        return "Attended classes cannot exceed total classes.";
    }

    // Check extremely large values
    if (!Number.isSafeInteger(total) || !Number.isSafeInteger(attended)) {
        return "Please enter smaller, valid numbers.";
    }

    return null;
}

// =====================================
// CALCULATE ATTENDANCE
// =====================================

function calculateAttendance() {

    // Validate inputs first
    const error = validateInputs();

    if (error) {
        errorMessage.textContent = error;
        result.hidden = true;
        return;
    }

    // Clear previous error
    errorMessage.textContent = "";

    const total = Number(totalClassesInput.value);
    const attended = Number(attendedClassesInput.value);

    // Calculate percentage
    const percentage = (attended / total) * 100;

    // Calculate classes required to reach 75%
    const deficit = (TARGET / 100 * total) - attended;

    const requiredClasses = deficit > 0
        ? Math.ceil(deficit / (1 - TARGET / 100))
        : 0;

    // Calculate maximum future absences
    const missableClasses = Math.max(
        0,
        Math.floor(
            (attended - (TARGET / 100 * total)) /
            (TARGET / 100)
        )
    );

    // Display results
    document.getElementById("attendancePercentage").textContent =
        percentage.toFixed(2) + "%";

    document.getElementById("requiredClasses").textContent =
        requiredClasses;

    document.getElementById("missableClasses").textContent =
        missableClasses;

    // Display target
    document.getElementById("targetPercentage").textContent =
        TARGET + "%";

    document.getElementById("attendedDisplay").textContent =
        attended;

    document.getElementById("totalDisplay").textContent =
        total;

    // Attendance status
    const status = document.getElementById("status");

    if (percentage >= TARGET) {

        status.textContent = "You are meeting the 75% attendance target.";

        status.className = "status good";

    } else {

        status.textContent = "Your attendance is below the 75% target.";

        status.className = "status bad";
    }

    // Show result
    result.hidden = false;
}

// =====================================
// BUTTON EVENT
// =====================================

calculateBtn.addEventListener("click", calculateAttendance);

// =====================================
// CLEAR ERRORS WHEN INPUT CHANGES
// =====================================

totalClassesInput.addEventListener("input", clearErrors);
attendedClassesInput.addEventListener("input", clearErrors);

function clearErrors() {
    errorMessage.textContent = "";
    result.hidden = true;
}
