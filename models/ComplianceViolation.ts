// models/ComplianceViolation.ts
import mongoose from "mongoose"

const ComplianceViolationSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Company",
    },

    incidentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true,
    },

    ruleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ComplianceRule",
      required: true,
    },

    ruleName: {
      type: String,
      required: true, // snapshot of rule name
    },

    ruleType: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "high",
    },

    resolved: {
      type: Boolean,
      default: false,
    },

    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
)
ComplianceViolationSchema.index({ companyId: 1 })
ComplianceViolationSchema.index({ incidentId: 1 })
ComplianceViolationSchema.index({ resolved: 1 })
export default mongoose.models.ComplianceViolation ||
  mongoose.model("ComplianceViolation", ComplianceViolationSchema)