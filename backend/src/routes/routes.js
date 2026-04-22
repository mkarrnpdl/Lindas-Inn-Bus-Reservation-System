import express from "express";
import user_controllers from "../controllers/userControllers.js";

const router = express.Router();

/* User Routes */
router.post("/login", user_controllers.login);
router.post("/add-user", user_controllers.insert);
router.get("/users", user_controllers.get);
router.put("/edit-user/:id", user_controllers.edit);
router.delete("/delete-user/:id", user_controllers.delete);

export default router;