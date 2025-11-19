import express from "express";
import { ThresholdsController } from "../controllers/thresholdsController.js";
import { requireAuth } from "../middleware/authMiddleWare.js"; // Import middleware

const router = express.Router();

router.get("/", ThresholdsController.list);
router.post("/", requireAuth, ThresholdsController.create); // Proteksi route ini
router.get("/latest", ThresholdsController.latest);

export default router;
