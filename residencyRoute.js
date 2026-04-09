import express from 'express';
import { createResidency, getAllResidencies, getResidency, updateResidency, deleteResidency } from '../controllers/resdCntrl.js';
import jwtCheck from '../config/auth0Config.js';

const router = express.Router();

// Routes
router.post("/create", createResidency);
router.get("/allresd", getAllResidencies);
router.get("/:id", getResidency);
router.put("/:id", updateResidency);
router.post("/:id/delete", deleteResidency); // Dùng POST thay vì DELETE để có thể gửi body

export { router as residencyRoute };
