import express from "express";
import { acceptRequest, getRequests, getTeacherDashboardStats, rejectRequest } from "../controller/teacherController.js"
import { isAuthenticated, isAuthorized } from "../middlewares/authMiddleware.js"


const router = express.Router();



router.get(
  "/fetch-dashboard-stats",
  isAuthenticated,
  isAuthorized("Teacher"),
  getTeacherDashboardStats
)

router.get(
  "/requests",
  isAuthenticated,
  isAuthorized("Teacher"),
  getRequests
)

router.put(
  "/requests/:requestId/accept",
  isAuthenticated,
  isAuthorized("Teacher"),
  acceptRequest
)

router.put(
  "/requests/:requestId/reject",
  isAuthenticated,
  isAuthorized("Teacher"),
  rejectRequest
)

export default router;