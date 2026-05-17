const STORAGE_KEY = "student-grade-tracker-students";

const form = document.querySelector("#studentForm");
const nameInput = document.querySelector("#studentName");
const gradeInput = document.querySelector("#studentGrade");
const formMessage = document.querySelector("#formMessage");
const tableBody = document.querySelector("#studentsTableBody");
const averageGrade = document.querySelector("#averageGrade");
const studentCount = document.querySelector("#studentCount");
const emptyState = document.querySelector("#emptyState");

let students = loadStudents();

function loadStudents() {
  const savedStudents = localStorage.getItem(STORAGE_KEY);

  if (!savedStudents) {
    return [];
  }

  try {
    const parsedStudents = JSON.parse(savedStudents);
    return Array.isArray(parsedStudents) ? parsedStudents : [];
  } catch {
    return [];
  }
}

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function getAverageGrade() {
  if (students.length === 0) {
    return 0;
  }

  const total = students.reduce((sum, student) => sum + student.grade, 0);
  return total / students.length;
}

function formatGrade(grade) {
  return Number.isInteger(grade) ? String(grade) : grade.toFixed(1);
}

function updateAverage() {
  averageGrade.textContent = formatGrade(getAverageGrade());
}

function updateStudentCount() {
  const count = students.length;
  studentCount.textContent = `${count} ${count === 1 ? "student" : "students"}`;
}

function renderStudents() {
  const average = getAverageGrade();

  tableBody.innerHTML = "";
  emptyState.classList.toggle("is-hidden", students.length > 0);

  students.forEach((student) => {
    const row = document.createElement("tr");
    const isAboveAverage = students.length > 1 && student.grade > average;
    const nameCell = document.createElement("td");
    const gradeCell = document.createElement("td");
    const statusCell = document.createElement("td");
    const actionCell = document.createElement("td");
    const status = document.createElement("span");
    const deleteButton = document.createElement("button");

    if (isAboveAverage) {
      row.classList.add("above-average");
    }

    nameCell.textContent = student.name;
    gradeCell.textContent = formatGrade(student.grade);

    status.className = `status ${isAboveAverage ? "is-above" : ""}`;
    status.textContent = isAboveAverage ? "Above Average" : "At/Below Avg";

    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.dataset.id = student.id;
    deleteButton.textContent = "Delete";

    statusCell.append(status);
    actionCell.append(deleteButton);
    row.append(nameCell, gradeCell, statusCell, actionCell);

    tableBody.append(row);
  });

  updateAverage();
  updateStudentCount();
}

function showError(message) {
  formMessage.textContent = message;
}

function clearError() {
  formMessage.textContent = "";
}

function validateStudent(name, gradeValue) {
  const grade = Number(gradeValue);

  if (!name.trim()) {
    return { error: "Please enter the student's name." };
  }

  if (gradeValue === "" || Number.isNaN(grade)) {
    return { error: "Please enter a valid grade." };
  }

  if (grade < 0 || grade > 100) {
    return { error: "Grade must be between 0 and 100." };
  }

  return {
    student: {
      id: Date.now(),
      name: name.trim(),
      grade,
    },
  };
}

function addStudent(event) {
  event.preventDefault();

  const result = validateStudent(nameInput.value, gradeInput.value);

  if (result.error) {
    showError(result.error);
    return;
  }

  students.push(result.student);
  saveStudents();
  renderStudents();
  clearError();
  form.reset();
  nameInput.focus();
}

function deleteStudent(studentId) {
  students = students.filter((student) => student.id !== studentId);
  saveStudents();
  renderStudents();
}

form.addEventListener("submit", addStudent);

tableBody.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-button");

  if (!deleteButton) {
    return;
  }

  deleteStudent(Number(deleteButton.dataset.id));
});

renderStudents();
