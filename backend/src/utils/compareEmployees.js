/**
 * Returns the list of fields that changed between two employee attribute objects.
 * Used by the JML engine to detect movers.
 */
const compareEmployees = (prev, current) => {
  const TRACKED_FIELDS = ['displayName', 'department', 'jobTitle', 'manager', 'email'];
  return TRACKED_FIELDS.filter((field) => prev[field] !== current[field]);
};

module.exports = compareEmployees;
