import express from "express";
import { assignedSupervisor, createStudent, createTeacher, deleteStudent, deleteTeacher, getAllProjects, getAllUsers, getDashboardStats, getProject, updateProjectStatus, updateStudent, updateTeacher } from "../controller/adminController.js"
import multer from "multer"
import { isAuthenticated, isAuthorized } from "../middlewares/authMiddleware.js"

const router = express.Router();

router.post("/create-student",
    isAuthenticated,
    isAuthorized("Admin"),
    createStudent
);

router.put(
    "/update-student/:id",
    isAuthenticated,
    isAuthorized("Admin"),
    updateStudent
);

router.delete(
    "/delete-student/:id",
    isAuthenticated,
    isAuthorized("Admin"),
    deleteStudent
);

router.post("/create-teacher",
    isAuthenticated,
    isAuthorized("Admin"),
    createTeacher
);

router.put(
    "/update-teacher/:id",
    isAuthenticated,
    isAuthorized("Admin"),
    updateTeacher
);

router.delete(
    "/delete-teacher/:id",
    isAuthenticated,
    isAuthorized("Admin"),
    deleteTeacher
);

router.get(
    "/users",
    isAuthenticated,
    isAuthorized("Admin"),
    getAllUsers
);

router.post(
    "/assign-supervisor",
    isAuthenticated,
    isAuthorized("Admin"),
    assignedSupervisor
);

router.get(
    "/project/:id",
    isAuthenticated,
    isAuthorized("Admin"),
    getProject
);

router.get(
    "/projects",
    isAuthenticated,
    isAuthorized("Admin"),
    getAllProjects
);

router.put(
    "/project/:id",
    isAuthenticated,
    isAuthorized("Admin"),
    updateProjectStatus
);

router.get(
    "/fetch-dashboard-stats",
    isAuthenticated,
    isAuthorized("Admin"),
    getDashboardStats
);



export default router;