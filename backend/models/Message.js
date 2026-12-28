
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
    {
        sender: {
            id: {
                type: mongoose.Schema.Types.ObjectId,
                required: true
            },
            role: {
                type: String,
                enum: ["individual", "organization"],
                required: true
            }
        },

        receiver: {
            id: {
                type: mongoose.Schema.Types.ObjectId,
                required: true
            },
            role: {
                type: String,
                enum: ["individual", "organization"],
                required: true
            }
        },

        content: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        isRead: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

messageSchema.index({ "sender.id": 1, "receiver.id": 1, createdAt: 1 });
messageSchema.index({ "receiver.id": 1, "receiver.role": 1, isRead: 1 });

module.exports = mongoose.model("Message", messageSchema);
