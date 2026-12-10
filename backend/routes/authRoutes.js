
const express = require("express");
const router = express.Router();

const {
    registerIndividual,
    registerOrganization,
    login
} = require("../controllers/authController");

const User = require("../models/User");
const Organization = require("../models/Organization");
const authMiddleware = require("../middleware/authMiddleware");

const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// REGISTER INDIVIDUAL
router.post("/register/individual", registerIndividual);

// REGISTER ORGANIZATION
router.post("/register/organization", registerOrganization);

// LOGIN
router.post("/login", login);

// GET PROFILE
router.get("/profile", authMiddleware, async (req, res) => {
    try {
        const Model = req.user.role === "individual" ? User : Organization;

        const account = await Model.findById(req.user.id).select("-password");

        if (!account) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        return res.status(200).json({
            message: "Profile retrieved successfully",
            profile: account
        });

    } catch (error) {
        console.error("PROFILE RETRIEVAL ERROR:", error);

        return res.status(500).json({
            message: "Server error while retrieving profile",
            error: error.message
        });
    }
});

// UPDATE PROFILE
router.put("/profile", authMiddleware, async (req, res) => {
    try {
        const {
            fullName,
            organizationName,
            industry,
            email,
            professionalTitle,
            category,
            bio,
            skills
        } = req.body;

        const updates = {};

        if (req.user.role === "individual") {

            if (organizationName !== undefined || industry !== undefined) {
                return res.status(400).json({
                    message: "Invalid fields for individual profile"
                });
            }

            if (fullName !== undefined) {
                if (
                    typeof fullName !== "string" ||
                    fullName.trim().length < 3 ||
                    fullName.trim().length > 50
                ) {
                    return res.status(400).json({
                        message: "Name must be between 3 and 50 characters"
                    });
                }

                updates.fullName = fullName.trim();
            }

            if (professionalTitle !== undefined) {
                if (
                    typeof professionalTitle !== "string" ||
                    professionalTitle.length > 100
                ) {
                    return res.status(400).json({
                        message: "Professional title cannot exceed 100 characters"
                    });
                }

                updates.professionalTitle = professionalTitle.trim();
            }

            if (category !== undefined) {
                if (
                    typeof category !== "string" ||
                    category.length > 100
                ) {
                    return res.status(400).json({
                        message: "Category cannot exceed 100 characters"
                    });
                }

                updates.category = category.trim();
            }

            if (bio !== undefined) {
                if (
                    typeof bio !== "string" ||
                    bio.length > 1000
                ) {
                    return res.status(400).json({
                        message: "Bio cannot exceed 1000 characters"
                    });
                }

                updates.bio = bio.trim();
            }

            if (skills !== undefined) {
                if (
                    typeof skills !== "string" ||
                    skills.length > 500
                ) {
                    return res.status(400).json({
                        message: "Skills cannot exceed 500 characters"
                    });
                }

                updates.skills = skills.trim();
            }

        } else if (req.user.role === "organization") {

            if (
                fullName !== undefined ||
                professionalTitle !== undefined ||
                category !== undefined ||
                bio !== undefined ||
                skills !== undefined
            ) {
                return res.status(400).json({
                    message: "Invalid fields for organization profile"
                });
            }

            if (organizationName !== undefined) {
                if (
                    typeof organizationName !== "string" ||
                    organizationName.trim().length < 3 ||
                    organizationName.trim().length > 100
                ) {
                    return res.status(400).json({
                        message: "Organization name must be between 3 and 100 characters"
                    });
                }

                updates.organizationName = organizationName.trim();
            }

            if (industry !== undefined) {
                if (
                    typeof industry !== "string" ||
                    industry.trim().length < 2 ||
                    industry.trim().length > 50
                ) {
                    return res.status(400).json({
                        message: "Industry must be between 2 and 50 characters"
                    });
                }

                updates.industry = industry.trim();
            }

        } else {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        // EMAIL VALIDATION
        if (email !== undefined) {
            if (typeof email !== "string") {
                return res.status(400).json({
                    message: "Invalid email address"
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            if (!isValidEmail(normalizedEmail)) {
                return res.status(400).json({
                    message: "Please enter a valid email address"
                });
            }

            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: req.user.id }
            });

            const existingOrganization = await Organization.findOne({
                email: normalizedEmail,
                _id: { $ne: req.user.id }
            });

            if (existingUser || existingOrganization) {
                return res.status(409).json({
                    message: "Email is already registered"
                });
            }

            updates.email = normalizedEmail;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No profile changes provided"
            });
        }

        // DEBUGGING
        console.log("PROFILE UPDATE REQUEST:", updates);
        console.log("USER ID:", req.user.id);
        console.log("USER ROLE:", req.user.role);

        const Model = req.user.role === "individual" ? User : Organization;

        const updatedAccount = await Model.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        console.log("UPDATED ACCOUNT FROM DATABASE:", updatedAccount);

        if (!updatedAccount) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            profile: updatedAccount
        });

    } catch (error) {
        console.error("PROFILE UPDATE ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email is already registered"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Server error while updating profile",
            error: error.message
        });
    }
});

module.exports = router;
