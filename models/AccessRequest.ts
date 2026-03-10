import mongoose from "mongoose"

const AccessRequestSchema = new mongoose.Schema({
  companyName: {
    type: String,
    required: true,
  },
  description: String,
  adminName: String,
  adminEmail: String,
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.AccessRequest ||
  mongoose.model("AccessRequest", AccessRequestSchema)