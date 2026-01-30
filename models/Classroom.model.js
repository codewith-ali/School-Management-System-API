const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 100
    },
    schoolId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'School',
        required: true,
        index: true
    },
    grade: {
        type: String,
        trim: true,
        maxlength: 50
    },
    section: {
        type: String,
        trim: true,
        maxlength: 20
    },
    capacity: {
        type: Number,
        required: true,
        min: 1,
        max: 200,
        default: 30
    },
    currentEnrollment: {
        type: Number,
        default: 0,
        min: 0
    },
    roomNumber: {
        type: String,
        trim: true,
        maxlength: 20
    },
    floor: {
        type: Number,
        min: 0
    },
    resources: [{
        name: {
            type: String,
            trim: true
        },
        quantity: {
            type: Number,
            min: 0
        },
        condition: {
            type: String,
            enum: ['excellent', 'good', 'fair', 'poor', 'needs_replacement'],
            default: 'good'
        }
    }],
    facilities: [{
        type: String,
        trim: true
    }],
    schedule: {
        startTime: String,
        endTime: String,
        days: [{
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        }]
    },
    teacherName: {
        type: String,
        trim: true,
        maxlength: 100
    },
    teacherEmail: {
        type: String,
        trim: true,
        lowercase: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    isActive: {
        type: Boolean,
        default: true
    },
    academicYear: {
        type: String,
        trim: true
    },
    notes: {
        type: String,
        trim: true,
        maxlength: 500
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Compound index for school and name uniqueness
classroomSchema.index({ schoolId: 1, name: 1, grade: 1, section: 1 });
classroomSchema.index({ isActive: 1 });

// Virtual for available seats
classroomSchema.virtual('availableSeats').get(function() {
    return this.capacity - this.currentEnrollment;
});

// Ensure virtuals are included in JSON
classroomSchema.set('toJSON', { virtuals: true });
classroomSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Classroom', classroomSchema);
