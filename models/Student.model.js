const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    studentId: {
        type: String,
        unique: true,
        trim: true
    },
    firstName: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 50
    },
    lastName: {
        type: String,
        required: true,
        trim: true,
        minlength: 1,
        maxlength: 50
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    phone: {
        type: String,
        trim: true,
        match: /^[\d\s\-\+\(\)]+$/
    },
    dateOfBirth: {
        type: Date,
        required: true
    },
    gender: {
        type: String,
        enum: ['male', 'female', 'other', 'prefer_not_to_say']
    },
    schoolId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'School',
        required: true,
        index: true
    },
    classroomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Classroom',
        index: true
    },
    enrollmentDate: {
        type: Date,
        default: Date.now,
        required: true
    },
    status: {
        type: String,
        enum: ['active', 'transferred', 'graduated', 'withdrawn', 'suspended'],
        default: 'active',
        index: true
    },
    grade: {
        type: String,
        trim: true,
        maxlength: 50
    },
    previousSchool: {
        name: String,
        lastGrade: String,
        transferDate: Date
    },
    guardianInfo: {
        primaryGuardian: {
            name: {
                type: String,
                trim: true,
                maxlength: 100
            },
            relationship: {
                type: String,
                trim: true
            },
            phone: {
                type: String,
                trim: true
            },
            email: {
                type: String,
                trim: true,
                lowercase: true
            },
            address: {
                type: String,
                trim: true,
                maxlength: 300
            }
        },
        secondaryGuardian: {
            name: {
                type: String,
                trim: true,
                maxlength: 100
            },
            relationship: {
                type: String,
                trim: true
            },
            phone: {
                type: String,
                trim: true
            },
            email: {
                type: String,
                trim: true,
                lowercase: true
            }
        }
    },
    medicalInfo: {
        allergies: [{
            type: String,
            trim: true
        }],
        medications: [{
            type: String,
            trim: true
        }],
        bloodType: {
            type: String,
            trim: true
        },
        specialNeeds: {
            type: String,
            trim: true,
            maxlength: 500
        }
    },
    address: {
        street: {
            type: String,
            trim: true,
            maxlength: 200
        },
        city: {
            type: String,
            trim: true,
            maxlength: 100
        },
        state: {
            type: String,
            trim: true,
            maxlength: 100
        },
        country: {
            type: String,
            trim: true,
            maxlength: 100
        },
        zipCode: {
            type: String,
            trim: true,
            maxlength: 20
        }
    },
    transferHistory: [{
        fromSchoolId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'School'
        },
        toSchoolId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'School'
        },
        fromClassroomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Classroom'
        },
        toClassroomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Classroom'
        },
        transferDate: {
            type: Date,
            default: Date.now
        },
        reason: {
            type: String,
            trim: true,
            maxlength: 500
        },
        processedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    }],
    notes: {
        type: String,
        trim: true,
        maxlength: 1000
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

// Auto-generate student ID before saving
studentSchema.pre('save', async function(next) {
    if (!this.studentId) {
        // Generate student ID: STU + timestamp + random 4 digits
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(1000 + Math.random() * 9000);
        this.studentId = `STU${timestamp}${random}`;
    }
    next();
});

// Indexes for performance
studentSchema.index({ studentId: 1 });
studentSchema.index({ schoolId: 1, status: 1 });
studentSchema.index({ classroomId: 1, status: 1 });
studentSchema.index({ firstName: 1, lastName: 1 });
studentSchema.index({ email: 1 });

// Virtual for full name
studentSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

// Virtual for age
studentSchema.virtual('age').get(function() {
    if (!this.dateOfBirth) return null;
    const today = new Date();
    const birthDate = new Date(this.dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
});

// Ensure virtuals are included in JSON
studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);
