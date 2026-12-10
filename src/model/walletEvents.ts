import mongoose, { Schema } from "mongoose";

const walletEventSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    tx_type: {
      type: String,
      enum: ["onramp", "created", "bet", "payout", "refund"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const WalletEvent = mongoose.model("WalletEvent", walletEventSchema);
