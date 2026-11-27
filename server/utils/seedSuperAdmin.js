const User = require('../models/User');
const { ROLES } = require('../config/constants');

module.exports = async function seedSuperAdmin() {
  const { SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD, SUPERADMIN_USERNAME, SUPERADMIN_NAME } = process.env;
  if (!SUPERADMIN_EMAIL || !SUPERADMIN_PASSWORD) return;
  const exists = await User.findOne({ role: ROLES.SUPER_ADMIN });
  if (exists) return;
  await User.create({
    name: SUPERADMIN_NAME || 'Super Admin',
    username: (SUPERADMIN_USERNAME || 'superadmin').toLowerCase(),
    email: SUPERADMIN_EMAIL.toLowerCase(),
    password: SUPERADMIN_PASSWORD, // hashed by pre-save hook
    role: ROLES.SUPER_ADMIN,
  });
  console.log(`Super admin created: ${SUPERADMIN_EMAIL}`);
};
