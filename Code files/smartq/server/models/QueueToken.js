import mongoose from 'mongoose';

const QueueTokenSchema = new mongoose.Schema(
  {
    tokenNumber: {
      type: Number,
      required: true
    },
    tokenCode: {
      type: String,
      required: true
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    patientName: {
      type: String,
      required: true,
      trim: true
    },
    patientPhone: {
      type: String,
      default: ''
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      default: null
    },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null
    },
    queueDate: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['waiting', 'serving', 'completed', 'skipped', 'cancelled'],
      default: 'waiting'
    },
    priority: {
      type: String,
      enum: ['normal', 'urgent'],
      default: 'normal'
    },
    checkedInViaQR: {
      type: Boolean,
      default: false
    },
    calledAt: {
      type: Date,
      default: null
    },
    completedAt: {
      type: Date,
      default: null
    },
    skippedAt: {
      type: Date,
      default: null
    },
    recallCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

QueueTokenSchema.index({ hospitalId: 1, departmentId: 1, queueDate: 1, tokenNumber: 1 }, { unique: true });

export default mongoose.model('QueueToken', QueueTokenSchema);
