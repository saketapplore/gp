import {connectDB} from './config/db.js'
import app from "./app.js"


// Database Connection

connectDB();

// Start Server

const PORT = process.env.PORT;

const server = app.listen(PORT, ()=> {
    console.log('server is running on port 4000')
})

//  Error Handling

process.on("unhandledRejection" , (err) => {
   console.error(`unhandled Rejection: ${err.message}`);
   server.close(() => process.exit(1));
});

process.on("uncaughtException" , (err) => {
   console.error(`uncaught Exception: ${err.message}`);
   process.exit(1);
});

export default server;