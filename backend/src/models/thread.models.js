import mongoose, { Schema } from "mongoose";

const messageSchema = new Schema(
    {
        role: {
            type: String,
            enum: ["user", "assistant"],
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

const threadSchema = new Schema(
    {
        threadId: {
            type: String,
            required: true,
            unique: true,
        },
        title: {
            type: String,
            default: "New Chat",
        },
        messages: [messageSchema],
    },
    {
        timestamps: true,
    }
);

export const Thread = mongoose.model("Thread", threadSchema);
