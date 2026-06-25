const XLSX = require('xlsx');
const Employee = require('../models/Employee');
const ExcelUpload = require('../models/ExcelUpload');
const excelService = require('../services/excel.service');
const mappingService = require('../services/mapping.service');
const AttributeMapping = require('../models/AttributeMapping');
const { success, error } = require('../utils/response');

const SAMPLE_EMPLOYEES = [
  { 'Employee ID': 'EMP001', 'Full Name': 'Alice Johnson',  'First Name': 'Alice',   'Last Name': 'Johnson',  'Work Email': 'alice.johnson@contoso.com',  'Department': 'Engineering', 'Job Title': 'Software Engineer',      'Manager Email': 'bob.smith@contoso.com',    'Mobile': '+1 555 0101', 'Office Location': 'New York'    },
  { 'Employee ID': 'EMP002', 'Full Name': 'Bob Smith',      'First Name': 'Bob',     'Last Name': 'Smith',    'Work Email': 'bob.smith@contoso.com',       'Department': 'Engineering', 'Job Title': 'Engineering Manager',    'Manager Email': 'carol.white@contoso.com',  'Mobile': '+1 555 0102', 'Office Location': 'New York'    },
  { 'Employee ID': 'EMP003', 'Full Name': 'Carol White',    'First Name': 'Carol',   'Last Name': 'White',    'Work Email': 'carol.white@contoso.com',     'Department': 'HR',          'Job Title': 'HR Director',            'Manager Email': '',                         'Mobile': '+1 555 0103', 'Office Location': 'Chicago'     },
  { 'Employee ID': 'EMP004', 'Full Name': 'David Lee',      'First Name': 'David',   'Last Name': 'Lee',      'Work Email': 'david.lee@contoso.com',       'Department': 'Finance',     'Job Title': 'Financial Analyst',      'Manager Email': 'carol.white@contoso.com',  'Mobile': '+1 555 0104', 'Office Location': 'Chicago'     },
  { 'Employee ID': 'EMP005', 'Full Name': 'Eva Martinez',   'First Name': 'Eva',     'Last Name': 'Martinez', 'Work Email': 'eva.martinez@contoso.com',    'Department': 'IT',          'Job Title': 'System Administrator',   'Manager Email': 'bob.smith@contoso.com',    'Mobile': '+1 555 0105', 'Office Location': 'Austin'      },
  { 'Employee ID': 'EMP006', 'Full Name': 'Frank Brown',    'First Name': 'Frank',   'Last Name': 'Brown',    'Work Email': 'frank.brown@contoso.com',     'Department': 'Sales',       'Job Title': 'Account Executive',      'Manager Email': 'carol.white@contoso.com',  'Mobile': '+1 555 0106', 'Office Location': 'Los Angeles' },
  { 'Employee ID': 'EMP007', 'Full Name': 'Grace Chen',     'First Name': 'Grace',   'Last Name': 'Chen',     'Work Email': 'grace.chen@contoso.com',      'Department': 'Engineering', 'Job Title': 'DevOps Engineer',        'Manager Email': 'bob.smith@contoso.com',    'Mobile': '+1 555 0107', 'Office Location': 'New York'    },
  { 'Employee ID': 'EMP008', 'Full Name': 'Henry Patel',    'First Name': 'Henry',   'Last Name': 'Patel',    'Work Email': 'henry.patel@contoso.com',     'Department': 'Finance',     'Job Title': 'Accounts Manager',       'Manager Email': 'david.lee@contoso.com',    'Mobile': '+1 555 0108', 'Office Location': 'Chicago'     },
  { 'Employee ID': 'EMP009', 'Full Name': 'Isla Nguyen',    'First Name': 'Isla',    'Last Name': 'Nguyen',   'Work Email': 'isla.nguyen@contoso.com',     'Department': 'IT',          'Job Title': 'Network Engineer',       'Manager Email': 'eva.martinez@contoso.com', 'Mobile': '+1 555 0109', 'Office Location': 'Austin'      },
  { 'Employee ID': 'EMP010', 'Full Name': 'James Wilson',   'First Name': 'James',   'Last Name': 'Wilson',   'Work Email': 'james.wilson@contoso.com',    'Department': 'Sales',       'Job Title': 'Sales Manager',          'Manager Email': 'carol.white@contoso.com',  'Mobile': '+1 555 0110', 'Office Location': 'Los Angeles' },
];

const sampleExcel = (req, res) => {
  const ws = XLSX.utils.json_to_sheet(SAMPLE_EMPLOYEES);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Employees');
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Disposition', 'attachment; filename="sync-bridge-sample.xlsx"');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buf);
};

const getAll = async (req, res, next) => {
  try {
    const { customerId, page = 1, limit = 50 } = req.query;
    if (!customerId) return error(res, 'customerId is required', 400);
    const employees = await Employee.find({ customerId })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ displayName: 1 });
    const total = await Employee.countDocuments({ customerId });
    success(res, { employees, total, page: Number(page), limit: Number(limit) });
  } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return error(res, 'Employee not found', 404);
    success(res, emp);
  } catch (err) { next(err); }
};

const upload = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded', 400);
    const { customerId } = req.body;
    if (!customerId) return error(res, 'customerId is required', 400);

    const { rows, columns } = excelService.parse(req.file.path);

    await ExcelUpload.create({
      customerId,
      uploadedBy: req.user?._id,
      originalName: req.file.originalname,
      storedFilename: req.file.filename,
      filePath: req.file.path,
      fileSize: req.file.size,
    });

    // If no mapping saved yet, return columns so the UI can prompt for mapping
    const mapping = await AttributeMapping.findOne({ customerId });
    if (!mapping || mapping.mappings.length === 0) {
      return success(res, { requiresMapping: true, columns }, 'Column mapping needed');
    }

    const normalized = mappingService.applyMapping(rows, mapping.mappings);
    success(res, { requiresMapping: false, count: normalized.length, sample: normalized.slice(0, 5) });
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await Employee.findByIdAndUpdate(req.params.id, { status: 'inactive' });
    success(res, null, 'Employee deactivated');
  } catch (err) { next(err); }
};

module.exports = { getAll, getOne, upload, remove, sampleExcel };
