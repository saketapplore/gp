import express from "express";
import {
    createDeadline
} from "../controller/deadlineController.js"
import {isAuthenticated, isAuthorized} from "../middlewares/authMiddleware.js"

const router = express.Router();

router.post(
    "/create-deadline/:id",
     isAuthenticated ,
     isAuthorized("Admin-Teacher"),
    createDeadline)
export default router;