import mongoose from 'mongoose';

const DepartmentSchema = new mongoose.Schema(
  {
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true
    },
    name: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true
    },
    code: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'GEN'
    },
    description: {
      type: String,
      default: ''
    },
    floor: {
      type: String,
      default: 'Ground Floor'
    },
    avgWaitMinutes: {
      type: Number,
      default: 15
    },
    isActive: {
      type: Boolean,
      default: true
    },
    queuePaused: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

DepartmentSchema.index({ hospitalId: 1, name: 1 }, { unique: true });

export default mongoose.model('Department', DepartmentSchema);
