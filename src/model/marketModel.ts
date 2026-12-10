import mongoose from "mongoose";
const ObjectId = mongoose.Schema.Types.ObjectId;

const marketSchema = new mongoose.Schema({
    creatorId: {
        type: ObjectId,
        ref: "User",
        required: true
    },
    title: {
        type: String,
        required: true,
        min: 3,
        trim: true
    },
    initialWager: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    side: {
        type: String,
        enum: ["YES", "NO", null],
        default: null,
    },
    expiry: {
        type: Date,
        required: true,
    },
    status: { type: String, enum: ["OPEN", "CLOSED", "RESOLVED"], default: "OPEN" },
    resolvedAt: { type: Date },

},
    { timestamps: true }
)

export const marketModel = mongoose.model("Market", marketSchema);