// Standard Entra (Graph API) user fields available for attribute mapping
export const ENTRA_FIELDS = [
  { value: 'displayName',        label: 'Display Name' },
  { value: 'givenName',          label: 'First Name' },
  { value: 'surname',            label: 'Last Name' },
  { value: 'userPrincipalName',  label: 'User Principal Name (UPN)' },
  { value: 'mail',               label: 'Email Address' },
  { value: 'jobTitle',           label: 'Job Title' },
  { value: 'department',         label: 'Department' },
  { value: 'companyName',        label: 'Company Name' },
  { value: 'mobilePhone',        label: 'Mobile Phone' },
  { value: 'businessPhones',     label: 'Business Phone' },
  { value: 'officeLocation',     label: 'Office Location' },
  { value: 'employeeId',         label: 'Employee ID' },
  { value: 'employeeType',       label: 'Employee Type' },
  { value: 'manager',            label: 'Manager (UPN)' },
  { value: 'streetAddress',      label: 'Street Address' },
  { value: 'city',               label: 'City' },
  { value: 'country',            label: 'Country' },
  { value: 'postalCode',         label: 'Postal Code' },
  { value: 'usageLocation',      label: 'Usage Location (ISO 3166)' },
];

export const ACTION_LABELS = {
  joiner:       { label: 'Joiner',         className: 'badge-green' },
  mover:        { label: 'Mover',          className: 'badge-blue' },
  leaver:       { label: 'Leaver',         className: 'badge-red' },
  entra_create: { label: 'Account Created', className: 'badge-green' },
  entra_update: { label: 'Account Updated', className: 'badge-blue' },
  entra_disable:{ label: 'Account Disabled', className: 'badge-red' },
  group_add:    { label: 'Group Added',    className: 'badge-blue' },
  group_remove: { label: 'Group Removed',  className: 'badge-yellow' },
};
