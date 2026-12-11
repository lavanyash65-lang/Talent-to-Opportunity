
const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema(
    {
        organization: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Organization",
            required: true
        },
        title: {
            type: String,
            required: true,
            trim: true
        },
        category: {
            type: String,
            required: true
        },
        workType: {
            type: String,
            required: true
        },
        location: {
            type: String,
            default: ""
        },
        budget: {
            type: String,
            default: ""
        },
        deadline: {
            type: Date,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        skills: {
            type: String,
            default: ""
        },
        applicants: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ["Active", "Closed"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Opportunity", opportunitySchema);
