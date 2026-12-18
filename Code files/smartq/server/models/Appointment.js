import mongoose from 'mongoose';

const AppointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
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
      required: true
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      default: null
    },
    appointmentDate: {
      type: String,
      required: [true, 'Appointment date is required']
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required']
    },
    reason: {
      type: String,
      default: ''
    },
    notes: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['scheduled', 'checked_in', 'in_queue', 'serving', 'completed', 'cancelled', 'no_show'],
      default: 'scheduled'
    },
    checkInCode: {
      type: String,
      unique: true,
      required: true
    },
    checkedInAt: {
      type: Date,
      default: null
    },
    tokenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'QueueToken',
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model('Appointment', AppointmentSchema);
