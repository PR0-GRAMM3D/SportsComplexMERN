const mongoose = require('mongoose');

const staffAssignmentSchema = new mongoose.Schema(
  {
    staff: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
    facility: { type: mongoose.Schema.Types.ObjectId, ref: 'Facility', required: true },
    assignmentDate: { type: Date, required: [true, 'Assignment date is required'] },
    // Stored as a free-form string so admins can use "Morning"/"Afternoon"/"Evening"
    // or specific times like "08:00-12:00" without a schema migration.
    shift: { type: String, required: [true, 'Shift is required'] },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

staffAssignmentSchema.index({ staff: 1, assignmentDate: 1 });

module.exports = mongoose.model('StaffAssignment', staffAssignmentSchema);
