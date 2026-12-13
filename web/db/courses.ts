// Courses Drillbook carries, loaded by `just seed`. Add a course and its run here (details from its
// nptel.ac.in/courses page) before ingesting it.

export const COURSES = [
  {
    id: "106106231",
    title: "Getting Started With Competitive Programming",
    discipline: "Computer Science and Engineering",
    weeks: 12,
    instructor: "Prof. Neeldhara Misra",
    institute: "IIT Gandhinagar",
    nptelUrl: "https://nptel.ac.in/courses/106106231",
  },
  {
    id: "106105235",
    title: "Blockchain and its Applications",
    discipline: "Computer Science and Engineering",
    weeks: 12,
    instructor: "Prof. Sandip Chakraborty, Prof. Shamik Sural",
    institute: "IIT Kharagpur",
    nptelUrl: "https://nptel.ac.in/courses/106105235",
  },
];

export const RUNS = [
  { id: "noc26_cs173", courseId: "106106231", term: "Jul–Oct 2026" },
  { id: "noc22_cs44", courseId: "106105235", term: "Jan–Apr 2022" },
];
