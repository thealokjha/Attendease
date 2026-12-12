// ============================================
// ATTENDEASE - STUDENT ATTENDANCE TRACKER
// ============================================

"use strict";

console.log("AttendEase is running!");

const ATTENDANCE_TARGET = 75;
const STORAGE_KEY = "attendease_subjects";

let subjects = [];

// ============================================
// DOM ELEMENTS
// ============================================

const addSubjectBtn = document.getElementById("addSubjectBtn");
const subjectsAddBtn = document.getElementById("subjectsAddBtn");
const subjectsContainer = document.getElementById("subjectsContainer");

const timetableInput = document.getElementById("timetableInput");
const uploadBtn = document.getElementById("uploadBtn");
const uploadStatus = document.getElementById("uploadStatus");

const extractionResult = document.getElementById("extractionResult");
const detectedSubjects = document.getElementById("detectedSubjects");

const confirmImport = document.getElementById("confirmImport");
const cancelImport = document.getElementById("cancelImport");

// ============================================
// LOCAL STORAGE
// ============================================

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    } catch (error) {
        console.error("Error saving data:", error);
        alert("Unable to save data in your browser.");
    }
}

function loadData() {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (!savedData) {
        subjects = [];
        return;
    }

    try {
        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            throw new Error("Invalid saved data format.");
        }

        subjects = parsedData.filter(subject => {
            return (
                subject &&
                typeof subject.name === "string" &&
                subject.name.trim().length > 0 &&
                typeof subject.id === "number" &&
                Number.isFinite(subject.id) &&
                Number.isInteger(subject.attended) &&
                Number.isInteger(subject.total) &&
                subject.total >= 0 &&
                subject.attended >= 0 &&
                subject.attended <= subject.total
            );
        });
    } catch (error) {
        console.error("Error loading saved data:", error);
        subjects = [];
    }
}

// ============================================
// SUBJECT MANAGEMENT
// ============================================

function addSubject() {
    const subjectName = prompt("Enter subject name:");

    if (!subjectName || !subjectName.trim()) {
        return;
    }

    const name = subjectName.trim();

    const exists = subjects.some(
        subject => subject.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert("This subject already exists!");
        return;
    }

    subjects.push({
        id: Date.now() + Math.random(),
        name,
        attended: 0,
        total: 0
    });

    saveData();
    displaySubjects();
    updateDashboard();
}

// ============================================
// ATTENDANCE CALCULATIONS
// ============================================

function calculateAttendance(subject) {
    if (subject.total === 0) {
        return 0;
    }

    return (subject.attended / subject.total) * 100;
}

function calculateRequiredClasses(subject) {
    const required =
        (ATTENDANCE_TARGET * subject.total / 100) - subject.attended;

    if (required <= 0) {
        return 0;
    }

    return Math.ceil(
        required / (1 - ATTENDANCE_TARGET / 100)
    );
}

// ============================================
// DISPLAY SUBJECTS
// ============================================

function displaySubjects() {
    if (!subjectsContainer) {
        return;
    }

    subjectsContainer.innerHTML = "";

    if (subjects.length === 0) {
        subjectsContainer.innerHTML =
            '<p class="empty-message">No subjects added yet. Add a subject manually or import your timetable.</p>';
        return;
    }

    subjects.forEach(subject => {
        const percentage = calculateAttendance(subject);
        const isOnTrack = percentage >= ATTENDANCE_TARGET;
        const status = isOnTrack ? "On Track" : "Below Target";
        const statusClass = isOnTrack ? "status-good" : "status-low";
        const required = calculateRequiredClasses(subject);

        const card = document.createElement("div");
        card.className = "subject-card";
        card.dataset.id = subject.id;

        const heading = document.createElement("h3");
        heading.textContent = subject.name;
        card.appendChild(heading);

        const details = document.createElement("div");

        details.innerHTML = `
            <div class="attendance-info">
                <span class="attendance-percentage">
                    ${percentage.toFixed(1)}%
                </span>

                <span class="attendance-status ${statusClass}">
                    ${status}
                </span>
            </div>

            <div class="progress-bar">
                <div class="progress-fill"
                     style="width: ${Math.min(percentage, 100)}%">
                </div>
            </div>

            <p class="class-count">
                ${subject.attended} attended out of ${subject.total} classes
            </p>

            <p class="required-classes">
                ${required === 0
                    ? "You have reached your attendance target."
                    : `Attend ${required} more consecutive classes to reach ${ATTENDANCE_TARGET}%.`}
            </p>

            <div class="attendance-actions">
                <button class="present-btn" data-action="present" type="button">
                    Present
                </button>

                <button class="absent-btn" data-action="absent" type="button">
                    Absent
                </button>
            </div>

            <button class="delete-btn" data-action="delete" type="button">
                Delete Subject
            </button>
        `;

        card.appendChild(details);
        subjectsContainer.appendChild(card);
    });
}

// ============================================
// MARK ATTENDANCE
// ============================================

function markAttendance(id, status) {
    const subject = subjects.find(subject => subject.id === id);

    if (!subject) {
        return;
    }

    subject.total++;

    if (status === "present") {
        subject.attended++;
    }

    saveData();
    displaySubjects();
    updateDashboard();
}

// ============================================
// DELETE SUBJECT
// ============================================

function deleteSubject(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this subject?"
    );

    if (!confirmed) {
        return;
    }

    subjects = subjects.filter(subject => subject.id !== id);

    saveData();
    displaySubjects();
    updateDashboard();
}

// ============================================
// DASHBOARD VISUALS
// ============================================

function updateOverviewVisual() {
    const attendanceElement =
        document.getElementById("overallAttendance");

    const circle =
        document.querySelector(".overview-progress");

    const percentageElement =
        document.getElementById("overviewPercentage");

    const messageElement =
        document.getElementById("overviewMessage");

    if (!attendanceElement) {
        return;
    }

    const percentage =
        parseFloat(attendanceElement.textContent.replace("%", "")) || 0;

    const safePercentage = Math.max(0, Math.min(percentage, 100));

    if (circle) {
        circle.style.background =
            `conic-gradient(#7658e8 ${safePercentage * 3.6}deg, #eceaf5 0deg)`;
    }

    if (percentageElement) {
        percentageElement.textContent = percentage.toFixed(1) + "%";
    }

    if (messageElement) {
        if (percentage >= ATTENDANCE_TARGET) {
            messageElement.textContent =
                "You are meeting your attendance goal.";
        } else if (percentage > 0) {
            messageElement.textContent =
                `You are currently below your ${ATTENDANCE_TARGET}% goal.`;
        } else {
            messageElement.textContent =
                "Start recording your classes.";
        }
    }
}

// ============================================
// DASHBOARD STATISTICS
// ============================================

function updateDashboard() {
    let totalAttended = 0;
    let totalClassesCount = 0;

    subjects.forEach(subject => {
        totalAttended += subject.attended;
        totalClassesCount += subject.total;
    });

    const percentage = totalClassesCount === 0
        ? 0
        : (totalAttended / totalClassesCount) * 100;

    const overallAttendance =
        document.getElementById("overallAttendance");

    const classesAttended =
        document.getElementById("classesAttended");

    const totalClasses =
        document.getElementById("totalClasses");

    if (overallAttendance) {
        overallAttendance.textContent = percentage.toFixed(1) + "%";
    }

    if (classesAttended) {
        classesAttended.textContent = totalAttended;
    }

    if (totalClasses) {
        totalClasses.textContent = totalClassesCount;
    }

    updateOverviewVisual();
}

// ============================================
// SIDEBAR NAVIGATION
// ============================================

function updateActiveNavigation() {
    const navLinks = document.querySelectorAll(".nav-link");

    const currentSection = window.location.hash || "#dashboard";

    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === currentSection
        );
    });
}

window.addEventListener("hashchange", updateActiveNavigation);

// ============================================
// TIMETABLE IMPORTER
// ============================================

// Configure PDF.js worker

if (typeof pdfjsLib !== "undefined") {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

// ============================================
// READ PDF FILES
// ============================================

async function readPDF(file) {
    if (typeof pdfjsLib === "undefined") {
        throw new Error(
            "PDF reader library is not loaded. Check the PDF.js script in index.html."
        );
    }

    const buffer = await file.arrayBuffer();

    const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(buffer)
    }).promise;

    let text = "";

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();

        text += content.items
            .map(item => item.str)
            .join(" ") + "\n";
    }

    return text;
}

// ============================================
// READ EXCEL FILES
// ============================================

async function readExcel(file) {
    if (typeof XLSX === "undefined") {
        throw new Error(
            "Excel reader library is not loaded. Check the SheetJS script in index.html."
        );
    }

    const buffer = await file.arrayBuffer();

    const workbook = XLSX.read(buffer, {
        type: "array"
    });

    let text = "";

    workbook.SheetNames.forEach(sheetName => {
        const sheet = workbook.Sheets[sheetName];

        text += XLSX.utils.sheet_to_csv(sheet) + "\n";
    });

    return text;
}

// ============================================
// READ IMAGE FILES
// ============================================

async function readImage(file) {
    if (typeof Tesseract === "undefined") {
        throw new Error(
            "Image text reader library is not loaded. Check the Tesseract.js script in index.html."
        );
    }

    const result = await Tesseract.recognize(
        file,
        "eng",
        {
            logger: message => {
                if (
                    message.status === "recognizing text" &&
                    uploadStatus
                ) {
                    uploadStatus.textContent =
                        "Recognizing image text: " +
                        Math.round(message.progress * 100) + "%";
                }
            }
        }
    );

    return result.data.text;
}

// ============================================
// DETECT FILE FORMAT
// ============================================

async function extractFile(file) {
    const extension = file.name
        .split(".")
        .pop()
        .toLowerCase();

    if (extension === "pdf") {
        return await readPDF(file);
    }

    if (["xlsx", "xls"].includes(extension)) {
        return await readExcel(file);
    }

    if (["jpg", "jpeg", "png"].includes(extension)) {
        return await readImage(file);
    }

    throw new Error("Unsupported file format: " + file.name);
}

// ============================================
// EXTRACT POSSIBLE SUBJECTS
// ============================================

function findSubjects(text) {
    const lines = text
        .split(/\n/)
        .map(line => line.trim())
        .filter(line => line.length > 2);

    const ignoredWords = [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
        "subject",
        "time",
        "room",
        "class",
        "semester",
        "department",
        "faculty",
        "period",
        "break",
        "lunch"
    ];

    const candidates = new Set();

    lines.forEach(line => {
        const cleaned = line
            .replace(/[|]/g, " ")
            .replace(/\s+/g, " ")
            .trim();

        const normalized = cleaned.toLowerCase();

        if (
            cleaned.length > 3 &&
            cleaned.length < 80 &&
            !ignoredWords.some(word => normalized === word) &&
            !/^\d+$/.test(cleaned)
        ) {
            candidates.add(cleaned);
        }
    });

    return [...candidates];
}

// ============================================
// UPLOAD BUTTON
// ============================================

if (uploadBtn && timetableInput) {
    uploadBtn.addEventListener("click", () => {
        timetableInput.click();
    });
}

// ============================================
// PROCESS UPLOADED FILES
// ============================================

if (timetableInput) {
    timetableInput.addEventListener("change", async () => {
        const files = Array.from(timetableInput.files || []);

        if (files.length === 0) {
            return;
        }

        if (uploadStatus) {
            uploadStatus.textContent = "Starting file processing...";
        }

        if (extractionResult) {
            extractionResult.style.display = "none";
        }

        if (uploadBtn) {
            uploadBtn.disabled = true;
        }

        let combinedText = "";
        const errors = [];

        try {
            for (const file of files) {
                try {
                    if (uploadStatus) {
                        uploadStatus.textContent =
                            "Processing: " + file.name;
                    }

                    const extractedText = await extractFile(file);

                    combinedText += extractedText + "\n";

                } catch (error) {
                    console.error(error);

                    errors.push(
                        file.name + ": " + error.message
                    );
                }
            }

            if (!combinedText.trim()) {
                throw new Error(
                    "No readable text found in uploaded files."
                );
            }

            const subjectsFound = findSubjects(combinedText);

            if (detectedSubjects) {
                detectedSubjects.value = subjectsFound.join("\n");
            }

            if (extractionResult) {
                extractionResult.style.display = "block";
            }

            if (uploadStatus) {
                uploadStatus.textContent =
                    subjectsFound.length +
                    " possible entries extracted. Review the list and remove anything that is not a subject.";

                if (errors.length > 0) {
                    uploadStatus.textContent +=
                        " Some files could not be processed: " +
                        errors.join("; ");
                }
            }

        } catch (error) {
            console.error(error);

            if (uploadStatus) {
                uploadStatus.textContent = error.message;
            }

        } finally {
            if (uploadBtn) {
                uploadBtn.disabled = false;
            }
        }
    });
}

// ============================================
// CONFIRM IMPORT
// ============================================

if (confirmImport) {
    confirmImport.addEventListener("click", () => {
        const names = detectedSubjects
            ? detectedSubjects.value
                .split("\n")
                .map(name => name.trim())
                .filter(Boolean)
            : [];

        const existingNames = new Set(
            subjects.map(subject => subject.name.toLowerCase())
        );

        let added = 0;

        names.forEach(name => {
            if (existingNames.has(name.toLowerCase())) {
                return;
            }

            subjects.push({
                id: Date.now() + Math.random(),
                name,
                attended: 0,
                total: 0
            });

            existingNames.add(name.toLowerCase());
            added++;
        });

        saveData();
        displaySubjects();
        updateDashboard();

        if (uploadStatus) {
            uploadStatus.textContent =
                added + " new subjects added successfully.";
        }

        if (extractionResult) {
            extractionResult.style.display = "none";
        }

        if (timetableInput) {
            timetableInput.value = "";
        }
    });
}

// ============================================
// CANCEL IMPORT
// ============================================

if (cancelImport) {
    cancelImport.addEventListener("click", () => {
        if (extractionResult) {
            extractionResult.style.display = "none";
        }

        if (detectedSubjects) {
            detectedSubjects.value = "";
        }

        if (timetableInput) {
            timetableInput.value = "";
        }

        if (uploadStatus) {
            uploadStatus.textContent = "Import cancelled.";
        }
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

// Dashboard Add Subject button

if (addSubjectBtn) {
    addSubjectBtn.addEventListener("click", addSubject);
}

// My Subjects Add Subject button
// Add id="subjectsAddBtn" to this button in HTML.

if (subjectsAddBtn) {
    subjectsAddBtn.addEventListener("click", addSubject);
}

// Present, Absent and Delete actions

if (subjectsContainer) {
    subjectsContainer.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");

        if (!button) {
            return;
        }

        const card = button.closest(".subject-card");

        if (!card) {
            return;
        }

        const id = Number(card.dataset.id);
        const action = button.dataset.action;

        if (action === "present" || action === "absent") {
            markAttendance(id, action);
        }

        if (action === "delete") {
            deleteSubject(id);
        }
    });
}

// ============================================
// INITIALIZE ATTENDEASE
// ============================================

loadData();
displaySubjects();
updateDashboard();
updateActiveNavigation();

console.log("AttendEase initialized successfully!");
console.log("Attendance target:", ATTENDANCE_TARGET + "%");
console.log("Saved subjects:", subjects.length);