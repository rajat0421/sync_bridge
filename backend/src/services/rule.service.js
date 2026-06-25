const GroupRule = require('../models/GroupRule');

/**
 * Returns the list of Entra groups an employee should be in, based on their department.
 *
 * @param {string} customerId
 * @param {string} department
 * @returns {Promise<string[]>}
 */
const getGroupsForDepartment = async (customerId, department) => {
  const rule = await GroupRule.findOne({ customerId, department: new RegExp(`^${department}$`, 'i'), isActive: true });
  return rule ? rule.groups : [];
};

module.exports = { getGroupsForDepartment };
