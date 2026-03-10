import mongoose from "mongoose"

const UserSchema = new mongoose.Schema({
  clerkUserId: String,
  email: String,
  role: String,
  companyId: String,
})

export default mongoose.models.User ||
  mongoose.model("User", UserSchema)