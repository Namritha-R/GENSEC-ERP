import mongoose from "mongoose"

const DepartmentBudgetSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
  },
  department: String,
  period: {
    type: String,
    enum: ["weekly", "monthly", "yearly"],
    default: "monthly",
  },

  allocated: {
    type: Number,
    default: 0,
  },

  spent: {
    type: Number,
    default: 0,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.DepartmentBudget ||
  mongoose.model("DepartmentBudget", DepartmentBudgetSchema)