
const express = require("express");
const router = express.Router();

const Opportunity = require("../models/Opportunity");
const authMiddleware = require("../middleware/authMiddleware");

// BROWSE ACTIVE OPPORTUNITIES (INDIVIDUAL USERS)
router.get("/browse", async (req, res) => {
    try {
        const opportunities = await Opportunity.find({
            status: "Active",
            deadline: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        })
            .populate("organization", "organizationName")
            .sort({ createdAt: -1 });

        return res.status(200).json({ opportunities });

    } catch (error) {
        console.error("BROWSE OPPORTUNITIES ERROR:", error);

        return res.status(500).json({
            message: "Unable to retrieve opportunities"
        });
    }
});

router.use(authMiddleware);

router.use((req, res, next) => {
    if (req.user.role !== "organization") {
        return res.status(403).json({
            message: "Only organizations can manage opportunities"
        });
    }

    next();
});

// PUBLISH OPPORTUNITY
router.post("/", async (req, res) => {
    try {
        const {
            title,
            category,
            workType,
            location,
            budget,
            deadline,
            description,
            skills
        } = req.body;

        if (
            !title?.trim() ||
            !category ||
            !workType ||
            !deadline ||
            !description?.trim()
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const deadlineDate = new Date(deadline);

        if (Number.isNaN(deadlineDate.getTime())) {
            return res.status(400).json({
                message: "Invalid application deadline"
            });
        }

        if (deadlineDate < new Date(new Date().setHours(0, 0, 0, 0))) {
            return res.status(400).json({
                message: "Application deadline cannot be in the past"
            });
        }

        const opportunity = await Opportunity.create({
            organization: req.user.id,
            title: title.trim(),
            category,
            workType,
            location: location || "",
            budget: budget || "",
            deadline: deadlineDate,
            description: description.trim(),
            skills: skills || ""
        });

        return res.status(201).json({
            message: "Opportunity published successfully",
            opportunity
        });

    } catch (error) {
        console.error("PUBLISH OPPORTUNITY ERROR:", error);

        return res.status(500).json({
            message: "Unable to publish opportunity",
            error: error.message
        });
    }
});

// GET ORGANIZATION OPPORTUNITIES
router.get("/", async (req, res) => {
    try {
        const opportunities = await Opportunity.find({
            organization: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({ opportunities });

    } catch (error) {
        console.error("GET OPPORTUNITIES ERROR:", error);

        return res.status(500).json({
            message: "Unable to retrieve opportunities"
        });
    }
});

// UPDATE OPPORTUNITY STATUS
router.patch("/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Active", "Closed"].includes(status)) {
            return res.status(400).json({
                message: "Invalid opportunity status"
            });
        }

        const opportunity = await Opportunity.findOneAndUpdate(
            {
                _id: req.params.id,
                organization: req.user.id
            },
            { status },
            { new: true, runValidators: true }
        );

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        return res.status(200).json({
            message: "Opportunity status updated",
            opportunity
        });

    } catch (error) {
        console.error("UPDATE OPPORTUNITY ERROR:", error);

        return res.status(500).json({
            message: "Unable to update opportunity"
        });
    }
});

// DELETE OPPORTUNITY
router.delete("/:id", async (req, res) => {
    try {
        const opportunity = await Opportunity.findOneAndDelete({
            _id: req.params.id,
            organization: req.user.id
        });

        if (!opportunity) {
            return res.status(404).json({
                message: "Opportunity not found"
            });
        }

        return res.status(200).json({
            message: "Opportunity deleted successfully"
        });

    } catch (error) {
        console.error("DELETE OPPORTUNITY ERROR:", error);

        return res.status(500).json({
            message: "Unable to delete opportunity"
        });
    }
});

module.exports = router;
