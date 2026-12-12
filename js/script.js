
const TARGET = 75;

const totalInput = document.getElementById("totalClasses");
const attendedInput = document.getElementById("attendedClasses");
const calculateBtn = document.getElementById("calculateBtn");

const result = document.getElementById("result");
const errorMessage = document.getElementById("errorMessage");

calculateBtn.addEventListener("click", calculateAttendance);

function calculateAttendance() {

    const total = Number(totalInput.value);
    const attended = Number(attendedInput.value);

    errorMessage.textContent = "";
    result.hidden = true;

    // Input validation

    if (
        totalInput.value.trim() === "" ||
        attendedInput.value.trim() === ""
    ) {
        errorMessage.textContent = "Please enter both values.";
        return;
    }

    if (
        !Number.isInteger(total) ||
        !Number.isInteger(attended) ||
        total < 0 ||
        attended < 0
    ) {
        errorMessage.textContent =
            "Please enter valid non-negative whole numbers.";
        return;
    }

    if (total === 0) {
        errorMessage.textContent =
            "Total classes must be greater than zero.";
        return;
    }

    if (attended > total) {
        errorMessage.textContent =
            "Attended classes cannot exceed total classes.";
        return;
    }

    // Calculate attendance percentage

    const percentage = (attended / total) * 100;

    // Calculate classes required to reach 75%

    const deficit = (TARGET / 100 * total) - attended;

    const requiredClasses = deficit > 0
        ? Math.ceil(deficit / (1 - TARGET / 100))
        : 0;

    // Calculate maximum additional absences
    // while maintaining at least 75%

    const missableClasses = Math.max(
        0,
        Math.floor(
            (attended - (TARGET / 100 * total)) /
            (TARGET / 100)
        )
    );

    // Display results

    document.getElementById("attendancePercentage")
        .textContent = percentage.toFixed(2) + "%";

    document.getElementById("attendedResult")
        .textContent = attended;

    document.getElementById("totalResult")
        .textContent = total;

    document.getElementById("requiredClasses")
        .textContent = requiredClasses;

    document.getElementById("missableClasses")
        .textContent = missableClasses;

    // Attendance status

    const status = document.getElementById("status");

    if (percentage >= TARGET) {

        status.textContent = "You are meeting your attendance target.";

        status.className = "status good";

    } else {

        status.textContent = "Your attendance is below 75%.";

        status.className = "status bad";

    }

    result.hidden = false;
}
