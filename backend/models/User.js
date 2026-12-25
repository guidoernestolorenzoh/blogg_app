const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'El nombre es obligatorio'],
      trim: true,
    },
    googleId: {
      type: String,
      unique: true, 
      sparse: true,
      trim: true,
    },
    resetPasswordToken: {
      type: String,
      trim: true,
    },
    resetPasswordExpires: {
      type: Date,
    },
    email: {
      type: String,
      required: [true, 'El email es obligatorio'],
      unique: true, 
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [
        function () {
          return !this.googleId;
        },
        'La contraseña es obligatoria'
      ],
      minlength: [6, 'La contraseña debe tener al menos 6 caracteres'],
    },    
    role: {
      type: String,
      enum: ['admin', 'writer', 'member'],
      default: 'member', 
    },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],    
    bio: {
      type: String,
      default: '',
      maxlength: [1000, 'Máximo 1000 caracteres'],
    },
    avatar: {
      type: String, 
      default: '',
    },
    title: {
      type: String, 
      default: '',
      trim: true,
    },
  },
  { timestamps: true } 
);

userSchema.pre('save', async function () {
  if (!this.password || !this.isModified('password')) return; 
  const salt = await bcrypt.genSalt(10); 
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetPasswordExpires;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
