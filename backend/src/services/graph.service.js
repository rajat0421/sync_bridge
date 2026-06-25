const fetch = require('node-fetch');

const getToken = async (tenantId, clientId, clientSecret) => {
  const url = `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`;
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret,
    scope: 'https://graph.microsoft.com/.default',
  });

  const res = await fetch(url, { method: 'POST', body });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error_description || 'Failed to get access token');
  return data.access_token;
};

const graphRequest = async (method, path, tenantId, clientId, clientSecret, body = null) => {
  const token = await getToken(tenantId, clientId, clientSecret);
  const res = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...(body && { body: JSON.stringify(body) }),
  });

  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || `Graph API error: ${res.status}`);
  return data;
};

const testConnection = async (tenantId, clientId, clientSecret) => {
  try {
    await getToken(tenantId, clientId, clientSecret);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
};

const findUser = async (tenantId, clientId, clientSecret, field, value) => {
  try {
    const encoded = encodeURIComponent(`${field} eq '${value}'`);
    const data = await graphRequest('GET', `/users?$filter=${encoded}&$top=1`, tenantId, clientId, clientSecret);
    return data?.value?.[0] || null;
  } catch {
    return null;
  }
};

const createUser = (tenantId, clientId, clientSecret, payload) =>
  graphRequest('POST', '/users', tenantId, clientId, clientSecret, payload);

const updateUser = (tenantId, clientId, clientSecret, userId, payload) =>
  graphRequest('PATCH', `/users/${userId}`, tenantId, clientId, clientSecret, payload);

const disableUser = (tenantId, clientId, clientSecret, userId) =>
  graphRequest('PATCH', `/users/${userId}`, tenantId, clientId, clientSecret, { accountEnabled: false });

const addToGroup = (tenantId, clientId, clientSecret, groupId, userId) =>
  graphRequest('POST', `/groups/${groupId}/members/$ref`, tenantId, clientId, clientSecret, {
    '@odata.id': `https://graph.microsoft.com/v1.0/directoryObjects/${userId}`,
  });

const removeFromGroup = (tenantId, clientId, clientSecret, groupId, userId) =>
  graphRequest('DELETE', `/groups/${groupId}/members/${userId}/$ref`, tenantId, clientId, clientSecret);

const USER_SELECT = 'id,displayName,givenName,surname,userPrincipalName,mail,jobTitle,department,accountEnabled,createdDateTime,employeeId,mobilePhone,officeLocation,usageLocation,assignedLicenses,companyName';

const listUsers = (tenantId, clientId, clientSecret) =>
  graphRequest('GET', `/users?$top=10&$select=${USER_SELECT}&$orderby=displayName`, tenantId, clientId, clientSecret);

const getUser = (tenantId, clientId, clientSecret, userId) =>
  graphRequest('GET', `/users/${userId}?$select=${USER_SELECT}`, tenantId, clientId, clientSecret);

module.exports = { testConnection, findUser, createUser, updateUser, disableUser, addToGroup, removeFromGroup, listUsers, getUser };
