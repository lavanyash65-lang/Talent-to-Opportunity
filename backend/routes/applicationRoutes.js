const express = require("express");
const mongoose = require("mongoose");
const Application = require("../models/Application");
const Opportunity = require("../models/Opportunity");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Organization: list applications submitted to this organization's opportunities.
router.get("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "organization") return res.status(403).json({ message: "Organizations only" });
        const opportunities = await Opportunity.find({ organization: req.user.id }).select("_id title category");
        const ids = opportunities.map(item => item._id);
        const applications = await Application.find({ opportunity: { $in: ids } })
            .populate("individual", "fullName professionalTitle category skills")
            .populate("opportunity", "title category")
            .sort({ createdAt: -1 });
        return res.json({ applications });
    } catch (error) {
        console.error("APPLICATION LIST ERROR:", error);
        return res.status(500).json({ message: "Unable to load applications" });
    }
});

// Organization: update an application's review status.
router.patch("/:id/status", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "organization") return res.status(403).json({ message: "Organizations only" });
        if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid application ID" });
        const allowed = ["Under Review", "Shortlisted", "Hired", "Rejected"];
        if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid application status" });
        const application = await Application.findById(req.params.id).populate("opportunity", "organization");
        if (!application || String(application.opportunity.organization) !== String(req.user.id)) {
            return res.status(404).json({ message: "Application not found" });
        }
        application.status = req.body.status;
        await application.save();
        return res.json({ message: "Application status updated", application });
    } catch (error) {
        console.error("APPLICATION STATUS ERROR:", error);
        return res.status(500).json({ message: "Unable to update application status" });
    }
});

module.exports = router;
