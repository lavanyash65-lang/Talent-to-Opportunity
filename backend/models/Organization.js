
const mongoose = require("mongoose");

const organizationSchema = new mongoose.Schema(
    {
        organizationName: {
            type: String,
            required: [true, "Organization name is required"],
            trim: true,
            minlength: [3, "Organization name must contain at least 3 characters"],
            maxlength: [100, "Organization name cannot exceed 100 characters"]
        },

        industry: {
            type: String,
            required: [true, "Industry is required"],
            trim: true,
            minlength: [2, "Industry must contain at least 2 characters"],
            maxlength: [50, "Industry cannot exceed 50 characters"]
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

        location: {
            type: String,
            trim: true,
            maxlength: [150, "Location cannot exceed 150 characters"],
            default: ""
        },

        about: {
            type: String,
            trim: true,
            maxlength: [1000, "About cannot exceed 1000 characters"],
            default: ""
        },

        website: {
            type: String,
            trim: true,
            maxlength: [200, "Website cannot exceed 200 characters"],
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Organization", organizationSchema);
