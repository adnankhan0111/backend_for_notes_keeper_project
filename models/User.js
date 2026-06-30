const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  fullName: { type: String, required: true },   // NEW
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },      // NEW
  password: { type: String, required: true },
});

module.exports = mongoose.model('User', UserSchema);