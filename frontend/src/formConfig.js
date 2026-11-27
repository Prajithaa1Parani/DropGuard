// Everything the prediction form needs to know: courses, fields and sample students.

export const COURSES = [
  { code: 9070, name: "Communication Design" },
  { code: 9003, name: "Agronomy" },
  { code: 171, name: "Animation and Multimedia Design" },
  { code: 9670, name: "Advertising and Marketing Management" },
  { code: 9853, name: "Basic Education" },
  { code: 33, name: "Biofuel Production Technologies" },
  { code: 9130, name: "Equinculture" },
  { code: 9119, name: "Informatics Engineering" },
  { code: 9773, name: "Journalism and Communication" },
  { code: 9147, name: "Management" },
  { code: 9991, name: "Management (evening)" },
  { code: 9500, name: "Nursing" },
  { code: 9556, name: "Oral Hygiene" },
  { code: 9238, name: "Social Service" },
  { code: 8014, name: "Social Service (evening)" },
  { code: 9254, name: "Tourism" },
  { code: 9085, name: "Veterinary Nursing" },
].sort((a, b) => a.name.localeCompare(b.name));

// Number fields, grouped the way they appear on the form.
// "name" must match the field names the backend expects.
export const NUMBER_FIELDS = {
  profile: [
    { name: "age", label: "Age at enrolment", min: 15, max: 80, step: 1, hint: "years" },
    { name: "admission_grade", label: "Admission grade", min: 0, max: 200, step: 0.1, hint: "0–200" },
    { name: "previous_grade", label: "Previous grade", min: 0, max: 200, step: 0.1, hint: "0–200" },
  ],
  sem1: [
    { name: "sem1_enrolled", label: "Enrolled", hint: "subjects", min: 0, max: 30, step: 1 },
    { name: "sem1_approved", label: "Passed", hint: "subjects", min: 0, max: 30, step: 1 },
    { name: "sem1_grade", label: "Average grade", min: 0, max: 20, step: 0.01, hint: "0–20" },
  ],
  sem2: [
    { name: "sem2_enrolled", label: "Enrolled", hint: "subjects", min: 0, max: 30, step: 1 },
    { name: "sem2_approved", label: "Passed", hint: "subjects", min: 0, max: 30, step: 1 },
    { name: "sem2_grade", label: "Average grade", min: 0, max: 20, step: 0.01, hint: "0–20" },
  ],
};

// Yes / No questions (sent to the backend as 1 or 0)
export const YES_NO_FIELDS = [
  { name: "tuition_paid", label: "Fees up to date" },
  { name: "debtor", label: "Unpaid debt" },
  { name: "scholarship", label: "Scholarship" },
];

export const EMPTY_FORM = {
  course: "",
  daytime_attendance: 1,
  age: "",
  admission_grade: "",
  previous_grade: "",
  scholarship: 0,
  tuition_paid: 1,
  debtor: 0,
  sem1_enrolled: "",
  sem1_approved: "",
  sem1_grade: "",
  sem2_enrolled: "",
  sem2_approved: "",
  sem2_grade: "",
};

// Ready-made examples so the app can be demonstrated quickly
export const SAMPLES = [
  {
    label: "Strong student",
    values: {
      course: 9500, daytime_attendance: 1, age: 19, admission_grade: 140, previous_grade: 145,
      scholarship: 1, tuition_paid: 1, debtor: 0,
      sem1_enrolled: 7, sem1_approved: 7, sem1_grade: 13.5,
      sem2_enrolled: 8, sem2_approved: 8, sem2_grade: 13.8,
    },
  },
  {
    label: "Borderline student",
    values: {
      course: 9119, daytime_attendance: 1, age: 20, admission_grade: 125, previous_grade: 130,
      scholarship: 0, tuition_paid: 1, debtor: 0,
      sem1_enrolled: 6, sem1_approved: 4, sem1_grade: 11.5,
      sem2_enrolled: 6, sem2_approved: 3, sem2_grade: 11.0,
    },
  },
  {
    label: "At-risk student",
    values: {
      course: 9147, daytime_attendance: 1, age: 21, admission_grade: 118, previous_grade: 120,
      scholarship: 0, tuition_paid: 0, debtor: 1,
      sem1_enrolled: 6, sem1_approved: 2, sem1_grade: 10.5,
      sem2_enrolled: 6, sem2_approved: 1, sem2_grade: 10.0,
    },
  },
];

// Friendly names for the model's input features (used on the About page and in error messages)
export const FEATURE_LABELS = {
  course: "Course",
  daytime_attendance: "Daytime / evening attendance",
  age: "Age at enrolment",
  admission_grade: "Admission grade",
  previous_grade: "Previous qualification grade",
  scholarship: "Scholarship holder",
  tuition_paid: "Tuition fees up to date",
  debtor: "Has unpaid debt",
  sem1_enrolled: "1st semester – subjects enrolled",
  sem1_approved: "1st semester – subjects passed",
  sem1_grade: "1st semester – average grade",
  sem2_enrolled: "2nd semester – subjects enrolled",
  sem2_approved: "2nd semester – subjects passed",
  sem2_grade: "2nd semester – average grade",
};

// Replace technical field names inside a backend message with friendly ones
export function friendlyMessage(message) {
  let text = message;
  for (const [field, label] of Object.entries(FEATURE_LABELS)) {
    text = text.replaceAll(field, label);
  }
  return text;
}
