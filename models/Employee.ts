import mongoose from "mongoose"

const EmployeeSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
    required: true,
  },

  clerkUserId: String,

  email: {
    type: String,
    required: true,
  },

  fullName: {
    type: String,
    required: true,
  },

  role: {
    type: String,
    required: true,
  },

  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Team",
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
})
EmployeeSchema.index({ email: 1, companyId: 1 }, { unique: true })
export default mongoose.models.Employee ||
  mongoose.model("Employee", EmployeeSchema)