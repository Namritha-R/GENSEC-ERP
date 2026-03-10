import mongoose from "mongoose"

const InventorySchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Company",
  },

  name: {
    type: String,
    required: true,
  },

  price: {
    type: Number,
    default: 0,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.Inventory ||
  mongoose.model("Inventory", InventorySchema)