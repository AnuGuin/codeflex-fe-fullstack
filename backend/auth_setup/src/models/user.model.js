import mongoose from "mongoose";

// Codeforces Profile Schema
const codeforcesSchema = new mongoose.Schema({
  handle: {
    type: String,
    required: true,
    trim: true,
  },
  rating: {
    type: Number,
    default: 0,
  },
  maxRating: {
    type: Number,
    default: 0,
  },
  rank: {
    type: String,
    default: "unrated",
  },
  maxRank: {
    type: String,
    default: "unrated",
  },
  contribution: {
    type: Number,
    default: 0,
  },
  friendOfCount: {
    type: Number,
    default: 0,
  },
  organization: {
    type: String,
    default: "N/A",
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

// CodeChef Profile Schema
const codechefSchema = new mongoose.Schema({
  handle: {
    type: String,
    required: true,
    trim: true,
  },
  name: {
    type: String,
    default: "",
  },
  country: {
    type: String,
    default: "N/A",
  },
  rating: {
    type: String,
    default: "N/A",
  },
  maxRating: {
    type: String,
    default: "N/A",
  },
  stars: {
    type: String,
    default: "N/A",
  },
  globalRank: {
    type: String,
    default: "N/A",
  },
  countryRank: {
    type: String,
    default: "N/A",
  },
  problemsSolved: {
    type: Number,
    default: 0,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

// Enhanced User Schema with Coding Platforms
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      trim: true,
    },
    // Codeforces account linking
    codeforces: {
      type: codeforcesSchema,
      default: null,
    },
    // CodeChef account linking
    codechef: {
      type: codechefSchema,
      default: null,
    },
    // Track if accounts are verified/linked
    accountsLinked: {
      hasCodeforces: {
        type: Boolean,
        default: false,
      },
      hasCodechef: {
        type: Boolean,
        default: false,
      },
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

// Method to update Codeforces profile
userSchema.methods.updateCodeforcesProfile = function(profileData) {
  this.codeforces = {
    handle: profileData.handle,
    rating: profileData.rating || 0,
    maxRating: profileData.max_rating || 0,
    rank: profileData.rank || "unrated",
    maxRank: profileData.max_rank || "unrated",
    contribution: profileData.contribution || 0,
    friendOfCount: profileData.friendOfCount || 0,
    organization: profileData.organization || "N/A",
    lastUpdated: new Date(),
  };
  this.accountsLinked.hasCodeforces = true;
  return this.save();
};

// Method to update CodeChef profile
userSchema.methods.updateCodechefProfile = function(profileData) {
  this.codechef = {
    handle: profileData.handle,
    name: profileData.name || "",
    country: profileData.country || "N/A",
    rating: profileData.rating || "N/A",
    maxRating: profileData.max_rating || "N/A",
    stars: profileData.stars || "N/A",
    globalRank: profileData.global_rank || "N/A",
    countryRank: profileData.country_rank || "N/A",
    problemsSolved: profileData.problems_solved || 0,
    lastUpdated: new Date(),
  };
  this.accountsLinked.hasCodechef = true;
  return this.save();
};

// Method to unlink Codeforces account
userSchema.methods.unlinkCodeforces = function() {
  this.codeforces = null;
  this.accountsLinked.hasCodeforces = false;
  return this.save();
};

// Method to unlink CodeChef account
userSchema.methods.unlinkCodechef = function() {
  this.codechef = null;
  this.accountsLinked.hasCodechef = false;
  return this.save();
};

const User = mongoose.model("User", userSchema);
export default User;