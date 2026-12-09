// Demo data seeder. Usage: npm run seed
// Only touches users whose email ends with DEMO_DOMAIN and the records linked to them.
// Re-running wipes and recreates the demo data; real accounts (e.g. the admin) are left alone.
import "dotenv/config";
import mongoose from "mongoose";
import { User } from "./models/user.js";
import { Project } from "./models/project.js";
import { Deadline } from "./models/deadline.js";
import { Notification } from "./models/notification.js";
import { SupervisorRequest } from "./models/supervisorRequest.js";

const DEMO_DOMAIN = "@demo.edu";
const DEMO_PASSWORD = "password123";
const day = 24 * 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * day);

await mongoose.connect(process.env.MONGO_URI, { dbName: "education" });

const admin = await User.findOne({ role: "Admin" });
if (!admin) {
  console.error("No Admin user found. Create an admin first.");
  process.exit(1);
}

// ---- clean previous demo data ----
const old = await User.find({ email: { $regex: `${DEMO_DOMAIN.replace(".", "\\.")}$` } }).select("_id");
const oldIds = old.map((u) => u._id);
const oldProjects = await Project.find({ student: { $in: oldIds } }).select("_id");
const oldProjectIds = oldProjects.map((p) => p._id);
await Promise.all([
  Notification.deleteMany({ user: { $in: oldIds } }),
  SupervisorRequest.deleteMany({ $or: [{ student: { $in: oldIds } }, { supervisor: { $in: oldIds } }] }),
  Deadline.deleteMany({ $or: [{ project: { $in: oldProjectIds } }, { name: /^\[Demo\]/ }] }),
  Project.deleteMany({ _id: { $in: oldProjectIds } }),
  User.deleteMany({ _id: { $in: oldIds } }),
]);

// ---- teachers ----
const teacherData = [
  { name: "Dr. Anita Sharma", key: "anita.sharma", department: "Computer Science", experties: ["Machine Learning", "Data Mining", "Python"], maxStudents: 4 },
  { name: "Prof. Rahul Verma", key: "rahul.verma", department: "Computer Science", experties: ["Web Development", "Cloud Computing", "DevOps"], maxStudents: 3 },
  { name: "Dr. Meera Iyer", key: "meera.iyer", department: "Information Technology", experties: ["Cyber Security", "Networks", "Blockchain"], maxStudents: 3 },
  { name: "Prof. Sanjay Gupta", key: "sanjay.gupta", department: "Electronics", experties: ["IoT", "Embedded Systems", "Robotics"], maxStudents: 2 },
];
const teachers = [];
for (const t of teacherData) {
  teachers.push(await User.create({
    name: t.name, email: `${t.key}${DEMO_DOMAIN}`, password: DEMO_PASSWORD, role: "Teacher",
    department: t.department, experties: t.experties, maxStudents: t.maxStudents,
  }));
}
const [T1, T2, T3, T4] = teachers;

// ---- students ----
const studentData = [
  ["Aarav Patel", "aarav.patel", "Computer Science"],
  ["Diya Singh", "diya.singh", "Computer Science"],
  ["Kabir Mehta", "kabir.mehta", "Computer Science"],
  ["Ishita Rao", "ishita.rao", "Computer Science"],
  ["Rohan Das", "rohan.das", "Information Technology"],
  ["Sneha Nair", "sneha.nair", "Information Technology"],
  ["Vikram Joshi", "vikram.joshi", "Electronics"],
  ["Pooja Reddy", "pooja.reddy", "Computer Science"],
  ["Arjun Kapoor", "arjun.kapoor", "Information Technology"],
  ["Neha Bansal", "neha.bansal", "Electronics"],
];
const students = [];
for (const [name, key, department] of studentData) {
  students.push(await User.create({ name, email: `${key}${DEMO_DOMAIN}`, password: DEMO_PASSWORD, role: "Student", department }));
}
const [S1, S2, S3, S4, S5, S6, S7, S8, S9, S10] = students;

// ---- projects: [student, supervisor|null, title, description, status, deadline] ----
const projectData = [
  [S1, T1, "Student Dropout Prediction using ML", "Build a classification model on academic and attendance records to flag students at risk of dropping out, with a dashboard for counsellors.", "approved", inDays(45)],
  [S2, T1, "Sentiment Analysis of Course Feedback", "NLP pipeline that classifies free-text course feedback by sentiment and topic to help departments improve teaching.", "approved", inDays(40)],
  [S3, T1, "Recommendation Engine for Elective Courses", "Hybrid collaborative and content-based recommender that suggests elective courses based on past grades and interests.", "completed", inDays(-20)],
  [S4, T2, "Cloud-Based Attendance System", "Face-recognition attendance system deployed on cloud functions with a React admin portal and monthly reports.", "approved", inDays(50)],
  [S5, T3, "Phishing URL Detection Browser Extension", "Browser extension that scores URLs in real time using lexical and host-based features to warn users of phishing.", "pending", inDays(60)],
  [S6, T3, "Blockchain-Based Certificate Verification", "Issue and verify academic certificates as hashes on a private chain so employers can validate them instantly.", "approved", inDays(35)],
  [S7, T4, "Smart Irrigation with IoT Sensors", "Soil-moisture and weather sensors feeding a microcontroller that schedules irrigation and reports via mobile app.", "completed", inDays(-30)],
  [S8, null, "Campus Navigation App with AR", "Mobile app that overlays directions and building info on the camera view for new students.", "pending", inDays(70)],
  [S9, null, "Online Examination Proctoring Tool", "Lightweight proctoring using webcam and tab-switch detection with automated flag reports.", "pending", inDays(65)],
  [S10, null, "Automated Library Book Sorting Robot", "Line-following robot with barcode scanner that sorts returned books onto the correct shelf trolley.", "rejected", inDays(55)],
];
const projects = [];
for (const [student, supervisor, title, description, status, deadline] of projectData) {
  projects.push(await Project.create({ student: student._id, supervisor: supervisor?._id ?? null, title, description, status, deadline }));
}

// feedback from supervisors
const fb = (sup, type, title, message) => ({ supervisorId: sup._id, type, title, message });
projects[0].feedback.push(
  fb(T1, "positive", "Good dataset selection", "The dataset covers the right features. Please document how missing values were handled."),
  fb(T1, "general", "Next milestone", "Have a baseline model with evaluation metrics ready for the next review."),
);
projects[1].feedback.push(fb(T1, "negative", "Literature review is thin", "Add at least five recent papers on aspect-based sentiment analysis before moving on."));
projects[2].feedback.push(
  fb(T1, "positive", "Excellent final report", "Clear evaluation and well-structured results. Approved for final submission."),
);
projects[3].feedback.push(fb(T2, "general", "Privacy considerations", "Add a short section on how face data is stored and when it is deleted."));
projects[5].feedback.push(fb(T3, "positive", "Strong architecture", "The hash-anchoring design is sound. Proceed with the verification portal."));
projects[6].feedback.push(fb(T4, "positive", "Great prototype", "Field test results are convincing. Well done."));
projects[9].feedback.push(fb(T2, "negative", "Scope too large", "Hardware cost and mechanical complexity are beyond the semester. Narrow the scope and resubmit."));
await Promise.all(projects.map((p) => p.save()));

// ---- link users <-> projects <-> supervisors ----
const assign = { [T1._id]: [S1, S2, S3], [T2._id]: [S4], [T3._id]: [S5, S6], [T4._id]: [S7] };
for (const t of teachers) {
  t.assignedStudents = (assign[t._id] || []).map((s) => s._id);
  await t.save();
}
for (let i = 0; i < students.length; i++) {
  const sup = projectData[i][1];
  students[i].project = projects[i]._id;
  students[i].supervisor = sup ? sup._id : null;
  await students[i].save();
}

// ---- supervisor requests ----
await SupervisorRequest.insertMany([
  { student: S1._id, supervisor: T1._id, message: "I would like to work on dropout prediction under your guidance.", status: "accepted" },
  { student: S2._id, supervisor: T1._id, message: "My NLP project fits your ML expertise. Could you supervise it?", status: "accepted" },
  { student: S3._id, supervisor: T1._id, message: "Requesting supervision for my recommender system project.", status: "accepted" },
  { student: S4._id, supervisor: T2._id, message: "Cloud attendance system, would love your help with deployment.", status: "accepted" },
  { student: S5._id, supervisor: T3._id, message: "Phishing detection falls under your security expertise.", status: "accepted" },
  { student: S6._id, supervisor: T3._id, message: "Blockchain certificates project, requesting your supervision.", status: "accepted" },
  { student: S7._id, supervisor: T4._id, message: "IoT irrigation project, requesting supervision.", status: "accepted" },
  { student: S8._id, supervisor: T2._id, message: "Mobile AR navigation app. Would you be open to supervising?", status: "pending" },
  { student: S9._id, supervisor: T3._id, message: "Proctoring tool uses security concepts you teach. Can you supervise?", status: "pending" },
  { student: S9._id, supervisor: T4._id, message: "Requesting supervision for online proctoring project.", status: "rejected" },
  { student: S10._id, supervisor: T4._id, message: "Library sorting robot, an embedded systems project.", status: "rejected" },
]);

// ---- deadlines ----
await Deadline.insertMany([
  { name: "[Demo] Project Proposal Submission", dueDate: inDays(-40), createdBy: admin._id },
  { name: "[Demo] Mid-term Progress Report", dueDate: inDays(7), createdBy: admin._id },
  { name: "[Demo] Final Report Submission", dueDate: inDays(45), createdBy: admin._id },
  { name: "[Demo] Final Presentation", dueDate: inDays(60), createdBy: admin._id },
  { name: "Prototype demo to supervisor", dueDate: inDays(14), createdBy: T1._id, project: projects[0]._id },
  { name: "Literature review revision", dueDate: inDays(5), createdBy: T1._id, project: projects[1]._id },
  { name: "Privacy section draft", dueDate: inDays(10), createdBy: T2._id, project: projects[3]._id },
]);

// ---- notifications ----
await Notification.insertMany([
  { user: T2._id, message: `${S8.name} sent you a supervision request.`, type: "request", priority: "medium", link: "/teacher/requests" },
  { user: T3._id, message: `${S9.name} sent you a supervision request.`, type: "request", priority: "medium", link: "/teacher/requests" },
  { user: S1._id, message: "Dr. Anita Sharma accepted your supervision request.", type: "approval", priority: "high", isRead: true },
  { user: S1._id, message: "New feedback on your project: Next milestone.", type: "feedback", priority: "medium" },
  { user: S2._id, message: "New feedback on your project: Literature review is thin.", type: "feedback", priority: "high" },
  { user: S2._id, message: "Reminder: Literature review revision is due in 5 days.", type: "deadline", priority: "high" },
  { user: S3._id, message: "Your project was marked as completed.", type: "approval", priority: "low", isRead: true },
  { user: S9._id, message: "Prof. Sanjay Gupta declined your supervision request.", type: "rejection", priority: "medium" },
  { user: S10._id, message: "Your project proposal was rejected. See supervisor feedback.", type: "rejection", priority: "high" },
  { user: S5._id, message: "Your project is awaiting approval from your supervisor.", type: "system", priority: "low" },
  { user: T1._id, message: "Mid-term Progress Report is due in 7 days.", type: "deadline", priority: "medium" },
]);

console.log(`Seeded: ${teachers.length} teachers, ${students.length} students, ${projects.length} projects`);
console.log(`Demo logins: <name>${DEMO_DOMAIN} / ${DEMO_PASSWORD}  (e.g. anita.sharma${DEMO_DOMAIN} as Teacher, aarav.patel${DEMO_DOMAIN} as Student)`);
await mongoose.disconnect();
