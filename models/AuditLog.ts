import mongoose from "mongoose"

const AuditLogSchema = new mongoose.Schema({
  companyId: String,

  actorId: String,
  actorEmail: String,

  action: String, // INCIDENT_CREATED, TEAM_CREATED etc.

  entityType: String, // Incident, Employee, Tool, Budget
  entityId: String,

  metadata: Object,

  timestamp: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.AuditLog ||
  mongoose.model("AuditLog", AuditLogSchema)