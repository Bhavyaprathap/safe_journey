import express from "express";
import { readFileSync, writeFileSync } from "fs";
import path from "path";

const router = express.Router();
const userFile = path.resolve("data/user.json");

// Get user profile
router.get("/profile", (req, res) => {
  try {
    const users = JSON.parse(readFileSync(userFile, "utf8"));
    res.json(users[0]); // Return first user for demo
  } catch (error) {
    res.status(500).json({ error: "Failed to load user profile" });
  }
});

// Update user preferences
router.put("/preferences", (req, res) => {
  try {
    const { preferences } = req.body;
    const users = JSON.parse(readFileSync(userFile, "utf8"));
    
    users[0].preferences = { ...users[0].preferences, ...preferences };
    writeFileSync(userFile, JSON.stringify(users, null, 2));
    
    res.json({ success: true, preferences: users[0].preferences });
  } catch (error) {
    res.status(500).json({ error: "Failed to update preferences" });
  }
});

// Emergency contacts
router.get("/emergency-contacts", (req, res) => {
  try {
    const users = JSON.parse(readFileSync(userFile, "utf8"));
    res.json(users[0].emergencyContacts);
  } catch (error) {
    res.status(500).json({ error: "Failed to load emergency contacts" });
  }
});

export default router;