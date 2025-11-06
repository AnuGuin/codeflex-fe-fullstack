import User from "../models/user.model.js";
import { asynchandler } from "../utils/asynchandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import axios from "axios";

// REGISTER user
export const registerUser = asynchandler(async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, "User already exists with this email");
  }

  const user = await User.create({ username, email, password });

  return res
    .status(201)
    .json(new ApiResponse(201, user, "User registered successfully"));
});

// LOGIN user (simple - no JWT, just check and return user info)
export const loginUser = asynchandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and password required");
  }

  const user = await User.findOne({ email });
  if (!user || user.password !== password) {
    throw new ApiError(401, "Invalid email or password");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Login successful"));
});

// LOGOUT user (simple response since no tokens/session here)
export const logoutUser = asynchandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, null, "User logged out successfully"));
});

// GET all users
export const getAllUsers = asynchandler(async (req, res) => {
  const users = await User.find();
  return res
    .status(200)
    .json(new ApiResponse(200, users, "Fetched all users"));
});

// GET USER PROFILE with coding stats - FIXED to return proper structure
export const getUserProfile = asynchandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Return with consistent structure
  return res.status(200).json({
    success: true,
    data: user,
    message: "User profile fetched successfully",
    linkedAccounts: {
      codeforces: user.accountsLinked?.hasCodeforces ? user.codeforces?.handle : null,
      codechef: user.accountsLinked?.hasCodechef ? user.codechef?.handle : null
    }
  });
});

// LINK CODEFORCES account
export const linkCodeforcesAccount = asynchandler(async (req, res) => {
  const { userId, codeforcesHandle } = req.body;

  if (!userId || !codeforcesHandle) {
    throw new ApiError(400, "User ID and Codeforces handle are required");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Call your Python backend endpoint to fetch Codeforces data
  try {
    const response = await axios.get(
      `http://localhost:8001/api/profile/codeforces/${codeforcesHandle}`
    );

    if (!response.data || response.data.error) {
      throw new ApiError(400, "Invalid Codeforces handle or failed to fetch data");
    }

    await user.updateCodeforcesProfile(response.data);

    return res.status(200).json({
      success: true,
      data: user,
      message: "Codeforces account linked successfully"
    });
  } catch (error) {
    console.error("Codeforces linking error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch Codeforces profile: " + error.message
    });
  }
});

// LINK CODECHEF account
export const linkCodechefAccount = asynchandler(async (req, res) => {
  const { userId, codechefHandle } = req.body;

  if (!userId || !codechefHandle) {
    throw new ApiError(400, "User ID and CodeChef handle are required");
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Call your Python backend endpoint to fetch CodeChef data
  try {
    const response = await axios.get(
      `http://localhost:8001/api/profile/codechef/${codechefHandle}`
    );

    if (!response.data || response.data.error) {
      throw new ApiError(400, "Invalid CodeChef handle or failed to fetch data");
    }

    await user.updateCodechefProfile(response.data);

    return res.status(200).json({
      success: true,
      data: user,
      message: "CodeChef account linked successfully"
    });
  } catch (error) {
    console.error("CodeChef linking error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to fetch CodeChef profile: " + error.message
    });
  }
});

// UPDATE/REFRESH CODEFORCES data
export const refreshCodeforcesData = asynchandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user || !user.accountsLinked.hasCodeforces) {
    throw new ApiError(404, "User not found or Codeforces not linked");
  }

  try {
    const response = await axios.get(
      `http://localhost:8001/api/profile/codeforces/${user.codeforces.handle}`
    );

    if (!response.data || response.data.error) {
      throw new ApiError(400, "Failed to refresh Codeforces data");
    }

    await user.updateCodeforcesProfile(response.data);

    return res.status(200).json({
      success: true,
      data: user,
      message: "Codeforces data refreshed successfully"
    });
  } catch (error) {
    console.error("Codeforces refresh error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to refresh Codeforces data: " + error.message
    });
  }
});

// UPDATE/REFRESH CODECHEF data
export const refreshCodechefData = asynchandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user || !user.accountsLinked.hasCodechef) {
    throw new ApiError(404, "User not found or CodeChef not linked");
  }

  try {
    const response = await axios.get(
      `http://localhost:8001/api/profile/codechef/${user.codechef.handle}`
    );

    if (!response.data || response.data.error) {
      throw new ApiError(400, "Failed to refresh CodeChef data");
    }

    await user.updateCodechefProfile(response.data);

    return res.status(200).json({
      success: true,
      data: user,
      message: "CodeChef data refreshed successfully"
    });
  } catch (error) {
    console.error("CodeChef refresh error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to refresh CodeChef data: " + error.message
    });
  }
});

// UNLINK CODEFORCES account
export const unlinkCodeforcesAccount = asynchandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  await user.unlinkCodeforces();

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Codeforces account unlinked successfully"));
});

// UNLINK CODECHEF account
export const unlinkCodechefAccount = asynchandler(async (req, res) => {
  const { userId } = req.params;

  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  await user.unlinkCodechef();

  return res
    .status(200)
    .json(new ApiResponse(200, user, "CodeChef account unlinked successfully"));
});