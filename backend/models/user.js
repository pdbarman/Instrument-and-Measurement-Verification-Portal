const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["manufacturer", "owner", "inspector"],
      required: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    orgName: {
      type: String,
      required: true,
      trim: true,
    },
    licenseId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    inspectorCode: {
  type: String,
  unique: true,
  sparse: true,
  trim: true,
},
manufacturerCode: {
  type: String,
  unique: true,
  sparse: true,
  trim: true,
},
ownerCode: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    assignedZone: {
      type: String,
      trim: true,
      default: '',
  },
},
  { timestamps: true }
);


module.exports = mongoose.model("User", userSchema);  
