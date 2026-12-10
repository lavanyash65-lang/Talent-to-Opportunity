
const User = require("../models/User");
const Organization = require("../models/Organization");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// INDIVIDUAL REGISTRATION
const registerIndividual = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Please provide valid input values"
            });
        }

        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName || !cleanEmail || !password) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        if (cleanName.length < 3 || cleanName.length > 50) {
            return res.status(400).json({
                message: "Name must contain 3 to 50 characters"
            });
        }

        if (!isValidEmail(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await User.findOne({ email: cleanEmail });

        if (existingUser) {
            return res.status(409).json({
                message: "Individual account already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            fullName: cleanName,
            email: cleanEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            message: "Individual registered successfully",
            userId: newUser._id
        });

    } catch (error) {
        console.error("Individual Registration Error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Server error during individual registration"
        });
    }
};

// ORGANIZATION REGISTRATION
const registerOrganization = async (req, res) => {
    try {
        const { organizationName, industry, email, password } = req.body;

        if (
            typeof organizationName !== "string" ||
            typeof industry !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                message: "Please provide valid input values"
            });
        }

        const cleanName = organizationName.trim();
        const cleanIndustry = industry.trim();
        const cleanEmail = email.trim().toLowerCase();

        if (!cleanName || !cleanIndustry || !cleanEmail || !password) {
            return res.status(400).json({
                message: "Please provide all required fields"
            });
        }

        if (cleanName.length < 3 || cleanName.length > 100) {
            return res.status(400).json({
                message: "Organization name must contain 3 to 100 characters"
            });
        }

        if (cleanIndustry.length < 2 || cleanIndustry.length > 50) {
            return res.status(400).json({
                message: "Industry must contain 2 to 50 characters"
            });
        }

        if (!isValidEmail(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingOrganization = await Organization.findOne({
            email: cleanEmail
        });

        if (existingOrganization) {
            return res.status(409).json({
                message: "Organization account already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newOrganization = await Organization.create({
            organizationName: cleanName,
            industry: cleanIndustry,
            email: cleanEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            message: "Organization registered successfully",
            organizationId: newOrganization._id
        });

    } catch (error) {
        console.error("Organization Registration Error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: error.message
            });
        }

        return res.status(500).json({
            message: "Server error during organization registration"
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            typeof role !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "Please provide email, password and role"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        if (!isValidEmail(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        let account;

        if (role === "individual") {
            account = await User.findOne({ email: cleanEmail });
        } else if (role === "organization") {
            account = await Organization.findOne({ email: cleanEmail });
        } else {
            return res.status(400).json({
                message: "Invalid account role"
            });
        }

        if (!account) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            account.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing in .env");
        }

        const token = jwt.sign(
            {
                id: account._id,
                role: role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            role
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        return res.status(500).json({
            message: "Server error during login"
        });
    }
};

module.exports = {
    registerIndividual,
    registerOrganization,
    login
};
