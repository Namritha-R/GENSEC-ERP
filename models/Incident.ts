import mongoose from "mongoose"

const IncidentSchema = new mongoose.Schema({
  companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
  title: String,
  description: String,
  severity: {
    type: String,
    enum: ["low", "medium", "high"],
  },
  status: {
    type: String,
    enum: ["open", "in_progress", "resolved", "closed_without_resolution",],
    default: "open",
  },
  teamId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Team",
  default: null,
},
  costImpact: { type: Number, default: 0 },
  createdBy: String,
  createdAt: { type: Date, default: Date.now },
  assignedTo: String,
  resolutionNotes: {
  type: [
    {
      note: String,
      addedBy: String,
      addedAt: Date,
    },
  ],
  default: [],
},
  resolvedAt: Date,
  closedAt: Date,
  toolsUsed:{ type: [String], default: [] },
  approvedByManager: { type: Boolean, default: false },
  slaDeadline: Date,
slaBreached: { type: Boolean, default: false },
})

export default mongoose.models.Incident ||
  mongoose.model("Incident", IncidentSchema)