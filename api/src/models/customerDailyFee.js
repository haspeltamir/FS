import mongoose from "mongoose";

const CustomerDailyFeeSchema = new mongoose.Schema(
  {
    // Keep date as YYYY-MM-DD string to simplify pivot and sorting.
    date: { type: String, required: true, trim: true },
    customer: { type: String, required: true, trim: true },
    totalFees: { type: Number, required: true },
  },
  { timestamps: true },
);

CustomerDailyFeeSchema.index({ date: 1, customer: 1 }, { unique: true });

export const CustomerDailyFee =
  mongoose.models.CustomerDailyFee ??
  mongoose.model("CustomerDailyFee", CustomerDailyFeeSchema);
