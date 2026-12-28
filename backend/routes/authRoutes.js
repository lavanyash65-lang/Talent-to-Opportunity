
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const {
    registerIndividual,
    registerOrganization,
    login
} = require("../controllers/authController");

const User = require("../models/User");
const Organization = require("../models/Organization");
const Opportunity = require("../models/Opportunity");
const Application = require("../models/Application");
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
            location,
            about,
            website,
            email,
            professionalTitle,
            category,
            bio,
            skills
        } = req.body;

        const updates = {};

        if (req.user.role === "individual") {
            if (
                organizationName !== undefined ||
                industry !== undefined ||
                location !== undefined ||
                website !== undefined ||
                about !== undefined
            ) {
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

            if (location !== undefined) {
                if (
                    typeof location !== "string" ||
                    location.trim().length > 150
                ) {
                    return res.status(400).json({
                        message: "Location cannot exceed 150 characters"
                    });
                }

                updates.location = location.trim();
            }

            if (about !== undefined) {
                if (
                    typeof about !== "string" ||
                    about.length > 1000
                ) {
                    return res.status(400).json({
                        message: "About cannot exceed 1000 characters"
                    });
                }

                updates.about = about.trim();
            }

            if (website !== undefined) {
                if (
                    typeof website !== "string" ||
                    website.trim().length > 200
                ) {
                    return res.status(400).json({
                        message: "Website cannot exceed 200 characters"
                    });
                }

                updates.website = website.trim();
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

        const Model = req.user.role === "individual" ? User : Organization;

        const updatedAccount = await Model.findByIdAndUpdate(
            req.user.id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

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

// GET SAVED AND APPLIED OPPORTUNITIES
router.get("/activity", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "individual") {
            return res.status(403).json({
                message: "Individuals only"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.json({
            saved: user.savedOpportunities.map(id => id.toString()),
            applied: user.appliedOpportunities.map(id => id.toString())
        });

    } catch (error) {
        console.error("ACTIVITY LOAD ERROR:", error);

        return res.status(500).json({
            message: "Unable to load activity"
        });
    }
});

// SAVE OR UNSAVE OPPORTUNITY
router.post("/activity/save", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "individual") {
            return res.status(403).json({
                message: "Individuals only"
            });
        }

        const { opportunityId, saved } = req.body;

        if (
            !mongoose.isValidObjectId(opportunityId) ||
            typeof saved !== "boolean"
        ) {
            return res.status(400).json({
                message: "Invalid request"
            });
        }

        const opportunity = await Opportunity.findById(opportunityId);

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        await User.findByIdAndUpdate(
            req.user.id,
            saved
                ? { $addToSet: { savedOpportunities: opportunityId } }
                : { $pull: { savedOpportunities: opportunityId } }
        );

        return res.json({
            message: saved
                ? "Opportunity saved"
                : "Opportunity removed"
        });

    } catch (error) {
        console.error("SAVE OPPORTUNITY ERROR:", error);

        return res.status(500).json({
            message: "Unable to update saved opportunities"
        });
    }
});

// APPLY FOR OPPORTUNITY
router.post("/activity/apply", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "individual") {
            return res.status(403).json({
                message: "Individuals only"
            });
        }

        const { opportunityId } = req.body;

        if (!mongoose.isValidObjectId(opportunityId)) {
            return res.status(400).json({
                message: "Invalid opportunity ID"
            });
        }

        const opportunity = await Opportunity.findOne({
            _id: opportunityId,
            status: "Active",
            deadline: {
                $gte: new Date(new Date().setHours(0, 0, 0, 0))
            }
        });

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity is no longer available"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (
            user.appliedOpportunities.some(
                id => id.toString() === opportunityId
            )
        ) {
            return res.status(409).json({
                message: "You have already applied"
            });
        }

        const application = await Application.create({
            opportunity: opportunity._id,
            individual: user._id,
            organization: opportunity.organization,
            status: "Applied"
        });

        user.appliedOpportunities.push(opportunityId);
        await user.save();
        await Opportunity.findByIdAndUpdate(opportunityId, { $inc: { applicants: 1 } });

        return res.status(201).json({
            message: "Application submitted successfully",
            applicationId: application._id
        });

    } catch (error) {
        console.error("APPLY OPPORTUNITY ERROR:", error);

        return res.status(500).json({
            message: "Unable to submit application"
        });
    }
});

module.exports = router;
