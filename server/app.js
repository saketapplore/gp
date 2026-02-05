import express from "express"
import cors from "cors"
import { config } from "dotenv"
import cookieParser from 'cookie-parser'
import { errorMiddleware } from "./middlewares/error.js"
import authRouter from "./router/userRoutes.js"
import adminRouter from "./router/adminRoutes.js"

config();
const app = express();

app.use(cors({
    origin: [process.env.FRONTEND_URL, "http://localhost:5173", "http://localhost:5174"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}))

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/admin", adminRouter);

app.use(errorMiddleware)


export default app;