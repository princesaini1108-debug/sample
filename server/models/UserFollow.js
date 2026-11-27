const mongoose = require('mongoose');

const userFollowSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    following: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { versionKey: false, timestamps: true }
);

userFollowSchema.index({ follower: 1, following: 1 }, { unique: true }); // no duplicate follows
userFollowSchema.index({ following: 1 });

module.exports = mongoose.model('UserFollow', userFollowSchema);
