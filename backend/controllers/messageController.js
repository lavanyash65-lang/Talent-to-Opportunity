
const mongoose = require("mongoose");

const Message = require("../models/Message");
const User = require("../models/User");
const Organization = require("../models/Organization");

const getAccount = async (id, role) => {
    if (role === "individual") {
        return User.findById(id).select("fullName email");
    }

    if (role === "organization") {
        return Organization.findById(id).select("organizationName email");
    }

    return null;
};

const getName = (account, role) => {
    if (!account) {
        return "Unknown account";
    }

    return role === "individual"
        ? account.fullName
        : account.organizationName;
};

const getConversations = async (req, res) => {
    try {
        const currentId = req.user.id;
        const currentRole = req.user.role;

        const messages = await Message.find({
            $or: [
                {
                    "sender.id": currentId,
                    "sender.role": currentRole
                },
                {
                    "receiver.id": currentId,
                    "receiver.role": currentRole
                }
            ]
        }).sort({ createdAt: -1 });

        const conversationMap = new Map();

        for (const message of messages) {
            const isSender =
                message.sender.id.toString() === currentId &&
                message.sender.role === currentRole;

            const otherId = isSender
                ? message.receiver.id
                : message.sender.id;

            const otherRole = isSender
                ? message.receiver.role
                : message.sender.role;

            const key = `${otherRole}:${otherId}`;

            if (!conversationMap.has(key)) {
                conversationMap.set(key, {
                    otherId: otherId.toString(),
                    otherRole,
                    lastMessage: message.content,
                    updatedAt: message.createdAt
                });
            }
        }

        const conversations = await Promise.all(
            Array.from(conversationMap.values()).map(async (conversation) => {
                const account = await getAccount(
                    conversation.otherId,
                    conversation.otherRole
                );

                const unreadCount = await Message.countDocuments({
                    "sender.id": conversation.otherId,
                    "sender.role": conversation.otherRole,
                    "receiver.id": currentId,
                    "receiver.role": currentRole,
                    isRead: false
                });

                return {
                    ...conversation,
                    name: getName(account, conversation.otherRole),
                    unreadCount
                };
            })
        );

        res.status(200).json({
            conversations
        });

    } catch (error) {
        console.error("Get conversations error:", error);

        res.status(500).json({
            message: "Failed to load conversations"
        });
    }
};

const getMessages = async (req, res) => {
    try {
        const { otherRole, otherId } = req.params;

        const currentId = req.user.id;
        const currentRole = req.user.role;

        if (
            !["individual", "organization"].includes(otherRole) ||
            otherRole === currentRole
        ) {
            return res.status(400).json({
                message: "Invalid conversation participant"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(otherId)) {
            return res.status(400).json({
                message: "Invalid account ID"
            });
        }

        const account = await getAccount(otherId, otherRole);

        if (!account) {
            return res.status(404).json({
                message: "Account not found"
            });
        }

        const conversationQuery = {
            $or: [
                {
                    "sender.id": currentId,
                    "sender.role": currentRole,
                    "receiver.id": otherId,
                    "receiver.role": otherRole
                },
                {
                    "sender.id": otherId,
                    "sender.role": otherRole,
                    "receiver.id": currentId,
                    "receiver.role": currentRole
                }
            ]
        };

        await Message.updateMany(
            {
                "sender.id": otherId,
                "sender.role": otherRole,
                "receiver.id": currentId,
                "receiver.role": currentRole,
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        const messages = await Message.find(
            conversationQuery
        ).sort({ createdAt: 1 });

        res.status(200).json({
            otherAccount: {
                id: otherId,
                role: otherRole,
                name: getName(account, otherRole)
            },
            messages
        });

    } catch (error) {
        console.error("Get messages error:", error);

        res.status(500).json({
            message: "Failed to load messages"
        });
    }
};

const sendMessage = async (req, res) => {
    try {
        let { receiverId, receiverRole, receiverEmail, content } = req.body;

        const senderId = req.user.id;
        const senderRole = req.user.role;

        if (receiverEmail && typeof receiverEmail === "string") {
            receiverRole = senderRole === "organization" ? "individual" : "organization";
            const cleanReceiverEmail = receiverEmail.trim().toLowerCase();
            const ReceiverModel = receiverRole === "individual" ? User : Organization;
            const receiverByEmail = await ReceiverModel.findOne({ email: cleanReceiverEmail }).select("_id");
            if (!receiverByEmail) {
                return res.status(404).json({ message: "No registered account found with that email address." });
            }
            receiverId = receiverByEmail._id.toString();
        }

        if (
            !receiverId ||
            !mongoose.Types.ObjectId.isValid(receiverId) ||
            !["individual", "organization"].includes(receiverRole) ||
            receiverRole === senderRole
        ) {
            return res.status(400).json({
                message: "Invalid receiver details"
            });
        }

        if (
            typeof content !== "string" ||
            !content.trim() ||
            content.trim().length > 2000
        ) {
            return res.status(400).json({
                message: "Message must contain 1 to 2000 characters"
            });
        }

        const receiver = await getAccount(receiverId, receiverRole);

        if (!receiver) {
            return res.status(404).json({
                message: "Receiver account not found"
            });
        }

        const message = await Message.create({
            sender: {
                id: senderId,
                role: senderRole
            },
            receiver: {
                id: receiverId,
                role: receiverRole
            },
            content: content.trim()
        });

        res.status(201).json({
            message: "Message sent successfully",
            data: message
        });

    } catch (error) {
        console.error("Send message error:", error);

        res.status(500).json({
            message: "Failed to send message"
        });
    }
};

module.exports = {
    getConversations,
    getMessages,
    sendMessage
};
