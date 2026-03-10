import mongoose from "mongoose"

const TeamSchema = new mongoose.Schema({
  companyId: String,
  name: String,
  description: String,
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.models.Team ||
  mongoose.model("Team", TeamSchema)