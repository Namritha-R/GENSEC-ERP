import mongoose from "mongoose"

const SystemOwnerSchema = new mongoose.Schema({
  clerkUserId: {
    type: String,
    required: true,
  },
  email: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  fullName: {
      type: String,
      required: true,
    },
  },
     {
    timestamps: { createdAt: true, updatedAt: false }, // only createdAt
  }
)

export default mongoose.models.SystemOwner ||
  mongoose.model("SystemOwner", SystemOwnerSchema)