const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
    opportunity: { type: mongoose.Schema.Types.ObjectId, ref: "Opportunity", required: true },
    individual: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true },
    status: { type: String, enum: ["Applied", "Under Review", "Shortlisted", "Hired", "Rejected"], default: "Applied" }
}, { timestamps: true });

applicationSchema.index({ opportunity: 1, individual: 1 }, { unique: true });

module.exports = mongoose.model("Application", applicationSchema);
