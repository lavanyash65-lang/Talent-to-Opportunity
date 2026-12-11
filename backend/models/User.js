
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
            minlength: [3, "Name must contain at least 3 characters"],
            maxlength: [50, "Name cannot exceed 50 characters"]
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: [100, "Email cannot exceed 100 characters"],
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Please enter a valid email address"
            ]
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must contain at least 6 characters"]
        },

        professionalTitle: {
            type: String,
            trim: true,
            maxlength: [100, "Professional title cannot exceed 100 characters"],
            default: "Photographer & Creative Artist"
        },

        category: {
            type: String,
            trim: true,
            default: ""
        },

        bio: {
            type: String,
            trim: true,
            maxlength: [1000, "About Me cannot exceed 1000 characters"],
            default: "Passionate creative professional interested in photography, videography and visual storytelling."
        },

        skills: {
            type: String,
            trim: true,
            default: "Photography, Editing, Videography"
        },

        savedOpportunities: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Opportunity"
        }],

        appliedOpportunities: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Opportunity"
        }]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
