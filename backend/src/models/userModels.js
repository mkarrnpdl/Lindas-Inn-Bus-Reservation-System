import database from "../configs/database.js";
import bcrypt from "bcrypt";

const user_models = {
    addUser: async (fullname, username, password) => {
        const hashedPassword = await bcrypt.hash(password, 10);
        const addUserQuery = "INSERT INTO users (fullname, username, password) VALUES (?, ?, ?)";

        return new Promise((resolve, reject) => {
            database.query(addUserQuery, [fullname, username, hashedPassword], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    getUser: () => {
        const getUserQuery = "SELECT id, fullname, username FROM users"; // never return passwords
        return new Promise((resolve, reject) => {
            database.query(getUserQuery, (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },

    // password param here is already the NEW plain-text password.
    // If the caller passes an empty string, we skip re-hashing and
    // keep the existing password in the DB.
    editUser: async (fullname, username, password, id) => {
        if (password && password.trim() !== "") {
            // New password provided — hash and update everything
            const hashedPassword = await bcrypt.hash(password, 10);
            const editQuery = "UPDATE users SET fullname = ?, username = ?, password = ? WHERE id = ?";
            return new Promise((resolve, reject) => {
                database.query(editQuery, [fullname, username, hashedPassword, id], (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                });
            });
        } else {
            // No new password — only update fullname and username
            const editQuery = "UPDATE users SET fullname = ?, username = ? WHERE id = ?";
            return new Promise((resolve, reject) => {
                database.query(editQuery, [fullname, username, id], (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                });
            });
        }
    },

    deleteUser: (id) => {
        const deleteQuery = "DELETE FROM users WHERE id = ?";
        return new Promise((resolve, reject) => {
            database.query(deleteQuery, [id], (error, result) => {
                if (error) reject(error);
                else resolve(result);
            });
        });
    },
};

export default user_models;