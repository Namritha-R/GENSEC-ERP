// models/ComplianceRule.ts
import mongoose from "mongoose"

const ComplianceRuleSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      required: true,
      enum: [
        "SLA_BREACH",
        "BUDGET_EXCEEDED",
        "NO_RESOLUTION",
        "TOOL_MISUSE",
        "TEAM_CHANGE",
      ],
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    config: {
      type: Object,
      default: {},
    },
  },
  { timestamps: true }
)

export default mongoose.models.ComplianceRule ||
  mongoose.model("ComplianceRule", ComplianceRuleSchema)