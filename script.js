const STORAGE_KEY = "cgpa-calculator-courses";

// Letter shown in the table for each grade point (5.0 scale)
const GRADES = { 5: "A", 4: "B", 3: "C", 2: "D", 1: "E", 0: "F" };

// Checked from the top down, so the first match wins
const DEGREE_CLASSES = [
  { min: 4.5, label: "First Class" },
  { min: 3.5, label: "Second Class Upper" },
  { min: 2.5, label: "Second Class Lower" },
  { min: 1.5, label: "Third Class" },
  { min: 1.0, label: "Pass" },
  { min: 0, label: "Fail" },
];

const form = document.querySelector("#course-form");
const nameInput = document.querySelector("#course-name");
const unitsInput = document.querySelector("#course-units");
const gradeSelect = document.querySelector("#course-grade");
const courseTable = document.querySelector("#course-table");
const courseList = document.querySelector("#course-list");
const emptyMessage = document.querySelector("#empty-message");
const clearButton = document.querySelector("#clear-all");
const gpaOutput = document.querySelector("#gpa");
const unitsOutput = document.querySelector("#total-units");
const classOutput = document.querySelector("#degree-class");

let courses = loadCourses();

/* ---------- Saving and loading ---------- */

function loadCourses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveCourses() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  } catch {
    // Storage is unavailable, so the app still works but won't remember courses
  }
}

/* ---------- Calculations ---------- */

function calculateResults() {
  const totalUnits = courses.reduce((sum, course) => sum + course.units, 0);
  const totalPoints = courses.reduce(
    (sum, course) => sum + course.units * course.points,
    0
  );

  // Round first, so the degree class always matches the CGPA on screen
  const cgpa = totalUnits === 0 ? 0 : Number((totalPoints / totalUnits).toFixed(2));

  return { totalUnits, cgpa };
}

function getDegreeClass(cgpa) {
  return DEGREE_CLASSES.find((entry) => cgpa >= entry.min).label;
}

/* ---------- Showing things on the page ---------- */

function createRow(course) {
  const row = document.createElement("tr");

  const nameCell = document.createElement("td");
  nameCell.textContent = course.name;

  const unitsCell = document.createElement("td");
  unitsCell.textContent = course.units;

  const gradeCell = document.createElement("td");
  gradeCell.textContent = GRADES[course.points];

  const actionCell = document.createElement("td");
  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "remove-btn";
  removeButton.textContent = "Remove";
  removeButton.dataset.id = course.id;
  removeButton.setAttribute("aria-label", `Remove ${course.name}`);
  actionCell.append(removeButton);

  row.append(nameCell, unitsCell, gradeCell, actionCell);
  return row;
}

function render() {
  courseList.replaceChildren(...courses.map(createRow));

  const hasCourses = courses.length > 0;
  courseTable.hidden = !hasCourses;
  clearButton.hidden = !hasCourses;
  emptyMessage.hidden = hasCourses;

  const { totalUnits, cgpa } = calculateResults();
  gpaOutput.value = cgpa.toFixed(2);
  unitsOutput.value = totalUnits;
  classOutput.value = hasCourses ? getDegreeClass(cgpa) : "Not available yet";
}

// A small bounce on the CGPA so you can see it just changed
function pulse(element) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  element.animate(
    [{ transform: "scale(1.12)" }, { transform: "scale(1)" }],
    { duration: 250, easing: "ease-out" }
  );
}

/* ---------- Events ---------- */

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const units = Number(unitsInput.value);
  const points = Number(gradeSelect.value);

  // A name made only of spaces passes "required", so catch it here
  if (name === "") {
    nameInput.value = "";
    nameInput.reportValidity();
    return;
  }

  courses.push({ id: Date.now(), name, units, points });
  saveCourses();
  render();
  pulse(gpaOutput);

  form.reset();
  nameInput.focus();
});

courseList.addEventListener("click", (event) => {
  const removeButton = event.target.closest(".remove-btn");
  if (!removeButton) return;

  const id = Number(removeButton.dataset.id);
  courses = courses.filter((course) => course.id !== id);
  saveCourses();
  render();
  pulse(gpaOutput);
});

clearButton.addEventListener("click", () => {
  if (!confirm("Remove all courses?")) return;

  courses = [];
  saveCourses();
  render();
  pulse(gpaOutput);
});

/* ---------- Start ---------- */

render();
