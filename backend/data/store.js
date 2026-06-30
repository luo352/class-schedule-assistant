const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'files');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const readFile = (fileName) => {
  const filePath = path.join(DATA_DIR, fileName);
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  }
  return [];
};

const writeFile = (fileName, data) => {
  const filePath = path.join(DATA_DIR, fileName);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  return data;
};

const store = {
  getCourses: () => readFile('courses.json'),
  saveCourse: (course) => {
    const courses = readFile('courses.json');
    const existingIndex = courses.findIndex(c => c.id === course.id);
    if (existingIndex >= 0) {
      courses[existingIndex] = course;
    } else {
      courses.push(course);
    }
    return writeFile('courses.json', courses);
  },
  updateCourse: (id, course) => {
    const courses = readFile('courses.json');
    const index = courses.findIndex(c => c.id === id);
    if (index === -1) {
      throw new Error('Course not found');
    }
    courses[index] = { ...course, id };
    return writeFile('courses.json', courses);
  },
  deleteCourse: (id) => {
    const courses = readFile('courses.json');
    const filtered = courses.filter(c => c.id !== id);
    writeFile('courses.json', filtered);
  },

  getAssignments: () => readFile('assignments.json'),
  saveAssignment: (assignment) => {
    const assignments = readFile('assignments.json');
    const existingIndex = assignments.findIndex(a => a.id === assignment.id);
    if (existingIndex >= 0) {
      assignments[existingIndex] = assignment;
    } else {
      assignments.push(assignment);
    }
    return writeFile('assignments.json', assignments);
  },
  updateAssignment: (id, assignment) => {
    const assignments = readFile('assignments.json');
    const index = assignments.findIndex(a => a.id === id);
    if (index === -1) {
      throw new Error('Assignment not found');
    }
    assignments[index] = { ...assignment, id };
    return writeFile('assignments.json', assignments);
  },
  deleteAssignment: (id) => {
    const assignments = readFile('assignments.json');
    const filtered = assignments.filter(a => a.id !== id);
    writeFile('assignments.json', filtered);
  },

  getExams: () => readFile('exams.json'),
  saveExam: (exam) => {
    const exams = readFile('exams.json');
    const existingIndex = exams.findIndex(e => e.id === exam.id);
    if (existingIndex >= 0) {
      exams[existingIndex] = exam;
    } else {
      exams.push(exam);
    }
    return writeFile('exams.json', exams);
  },
  updateExam: (id, exam) => {
    const exams = readFile('exams.json');
    const index = exams.findIndex(e => e.id === id);
    if (index === -1) {
      throw new Error('Exam not found');
    }
    exams[index] = { ...exam, id };
    return writeFile('exams.json', exams);
  },
  deleteExam: (id) => {
    const exams = readFile('exams.json');
    const filtered = exams.filter(e => e.id !== id);
    writeFile('exams.json', filtered);
  },

  getSettings: () => {
    const settings = readFile('settings.json');
    return settings.length > 0 ? settings[0] : {
      currentWeek: 1,
      totalWeeks: 20,
      semesterStartDate: new Date().toISOString().split('T')[0]
    };
  },
  saveSettings: (settings) => {
    return writeFile('settings.json', [settings]);
  }
};

module.exports = store;