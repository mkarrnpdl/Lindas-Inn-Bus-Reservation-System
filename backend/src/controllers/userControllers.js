import bcrypt from "bcrypt";
import user_models from "../models/userModels.js";
import validators from "../validators/validators.js";

const user_controllers = {
    login: async (request, response) => {
        try {
            const { username, password } = request.body;

            if (!username || !password) {
                return response.status(400).json({ message: "Username and password are required." });
            }

            const users = await validators.usernameExist(username);

            if (users.length === 0) {
                return response.status(401).json({ message: "Invalid username or password." });
            }

            const user = users[0];
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return response.status(401).json({ message: "Invalid username or password." });
            }

            response.status(200).json({ 
                message: "Login successful!",
                user: { 
                    id: user.id, 
                    fullname: user.fullname, 
                    username: user.username 
                } 
            });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    insert: async (request, response) => {
        try {
            const { fullname, username, password } = request.body;

            if (!fullname || !username || !password) {
                return response.status(400).json({ message: "All fields are required." });
            }

            const usernameExist = await validators.usernameExist(username);

            if (usernameExist.length > 0) {
                return response.status(409).json({ message: "Username already exists!" });
            }

            const result = await user_models.addUser(fullname, username, password);

            if (result && result.affectedRows === 1) {
                return response.status(201).json({ message: "Account created!" });
            }

            throw new Error("Failed to create account.");
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    get: async (_request, response) => {
        try {
            const result = await user_models.getUser();

            return response.status(200).json({ data: result });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    edit: async (request, response) => {
        try {
            const id = request.params.id;
            const { fullname, username, password } = request.body;

            if (!fullname || !username || !password) {
                return response.status(400).json({ message: "All fields are required." });
            }

            const result = await user_models.editUser(fullname, username, password, id);

            if (result.affectedRows === 1) {
                return response.status(200).json({ message: "Updated successfully." });
            }

            return response.status(404).json({ message: "User does not exist." });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    },

    delete: async (request, response) => {
        try {
            const id = request.params.id;

            const result = await user_models.deleteUser(id);

            if (result.affectedRows === 1) {
                return response.status(200).json({ message: "Deleted successfully." });
            }

            return response.status(404).json({ message: "User does not exist." });
        } catch (error) {
            response.status(500).json({ message: `Error: ${error.message}` });
        }
    }
};

export default user_controllers;