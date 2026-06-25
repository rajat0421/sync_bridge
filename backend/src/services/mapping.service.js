/**
 * Applies an AttributeMapping to raw Excel rows, producing normalized employee objects.
 * Also builds Microsoft Graph API payloads from normalized employees.
 */

/**
 * @param {object[]} rows         - Raw rows from excel.service.parse()
 * @param {object[]} mappings     - AttributeMapping.mappings array
 * @returns {object[]}            - Normalized employee objects
 */
const applyMapping = (rows, mappings) => {
  return rows
    .map((row) => {
      const normalized = {};
      for (const m of mappings) {
        const value = row[m.excelColumn];
        if (value !== undefined && value !== '') {
          normalized[m.entraField] = String(value).trim();
        }
      }
      // Derive correlationKey from the field marked isCorrelationKey
      const corrMapping = mappings.find((m) => m.isCorrelationKey);
      if (corrMapping) {
        normalized._correlationKey = normalized[corrMapping.entraField] || null;
        normalized._correlationField = corrMapping.entraField;
      }
      return normalized;
    })
    .filter((e) => e._correlationKey); // drop rows with no correlation value
};

/**
 * Builds a Microsoft Graph API user payload from a normalized employee.
 * Entra field names map directly to Graph API user properties.
 *
 * @param {object} normalized       - Output of applyMapping()
 * @param {object[]} mappings       - AttributeMapping.mappings array
 * @param {string} [passwordProfile]
 * @returns {object}                - Graph API user object
 */
const buildGraphPayload = (normalized, mappings, passwordProfile = null) => {
  const EXCLUDED = ['_correlationKey', '_correlationField'];
  const payload = {};

  for (const m of mappings) {
    if (EXCLUDED.includes(m.entraField)) continue;
    if (normalized[m.entraField] !== undefined) {
      payload[m.entraField] = normalized[m.entraField];
    }
  }

  if (passwordProfile) {
    payload.passwordProfile = passwordProfile;
    payload.accountEnabled = true;
  }

  return payload;
};

module.exports = { applyMapping, buildGraphPayload };
