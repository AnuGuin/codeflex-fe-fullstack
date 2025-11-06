import { Router } from "express";
import {
  registerUser,
  loginUser,
  logoutUser,
  getAllUsers,
  linkCodeforcesAccount,
  linkCodechefAccount,
  refreshCodeforcesData,
  refreshCodechefData,
  unlinkCodeforcesAccount,
  unlinkCodechefAccount,
  getUserProfile,
} from "../controller/user.controller.js";

const router = Router();

// ========== Authentication Routes ==========
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

// ========== User Management Routes ==========
router.get("/all", getAllUsers);
router.get("/profile/:userId", getUserProfile);

// ========== Codeforces Integration Routes ==========
router.post("/link-codeforces", linkCodeforcesAccount);
router.put("/refresh-codeforces/:userId", refreshCodeforcesData);
router.delete("/unlink-codeforces/:userId", unlinkCodeforcesAccount);

// ========== CodeChef Integration Routes ==========
router.post("/link-codechef", linkCodechefAccount);
router.put("/refresh-codechef/:userId", refreshCodechefData);
router.delete("/unlink-codechef/:userId", unlinkCodechefAccount);

export default router;