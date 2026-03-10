import mongoose from "mongoose"

const CompanySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  adminEmail: String,
  description: String,
  status: {
    type: String,
    enum: ["pending", "active", "suspended"],
    default: "pending",
  },
  totalBudget: {
    type: Number,
    default: 0,
  },
  createdBy: {
    type: String, // Clerk userId (Admin who requested)
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.Company ||
  mongoose.model("Company", CompanySchema)