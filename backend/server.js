import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import database from "./src/configs/database.js";
import router from "./src/routes/routes.js";

dotenv.config();
const app = express();

app.use(cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"], // DELETE was missing — broke booking/user deletion
}));

app.use(express.json());
app.use("/api", router);

const SERVER_PORT = process.env.SERVER_PORT ?? 3000;
app.listen(SERVER_PORT, (error) => {
    if (!error) {
        database; // triggers the pool connection log
        console.log(`Listening to PORT: ${SERVER_PORT}`);
        return;
    }
    console.log(error);
});