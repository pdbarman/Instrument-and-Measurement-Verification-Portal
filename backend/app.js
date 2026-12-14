const crypto = require('crypto');
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const User = require('./models/user');
const VerificationRequest = require('./models/verificationRequest');

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, '..')));

function isOwnerRole(role) {
  const normalized = (role || '').trim().toLowerCase().replace(/[_/]+/g, ' ');
  return (
    normalized === 'factory owner' ||
    normalized === 'factory business owner' ||
    normalized === 'business owner' ||
    normalized === 'owner'
  );
}

function isManufacturerRole(role) {
  return (role || '').trim().toLowerCase() === 'manufacturer';
}

function isInspectorRole(role) {
  return (role || '').trim().toLowerCase() === 'inspector';
}

function getRedirectByRole(role) {
  if (isInspectorRole(role)) {
    return '/inspector-module/inspector.html';
  }
  if (isManufacturerRole(role)) {
    return '/manufacturer-module/manufacturer.html';
  }
  if (isOwnerRole(role)) {
    return '/factory-owner-module/owner.html';
  }
  return '/index.html';
}

async function generateUniqueInspectorCode() {
  for (let i = 0; i < 100; i++) {
    const digits = crypto.randomInt(100, 1000);
    const code = `INSP-${digits}`;
    const exists = await User.exists({ inspectorCode: code });
    if (!exists) return code;
  }
  throw new Error('Unable to generate unique inspector code');
}

async function generateUniqueManufacturerCode() {
  for (let i = 0; i < 100; i++) {
    const digits = crypto.randomInt(100, 1000);
    const code = `#MF${digits}`;
    const exists = await User.exists({ manufacturerCode: code });
    if (!exists) return code;
  }
  throw new Error('Unable to generate unique manufacturer code');
}

async function generateUniqueOwnerCode() {
  for (let i = 0; i < 100; i++) {
    const digits = crypto.randomInt(100, 1000);
    const code = `#FO${digits}`;
    const exists = await User.exists({ ownerCode: code });
    if (!exists) return code;
  }
  throw new Error('Unable to generate unique owner code');
}

async function generateUniqueRequestId() {
  for (let i = 0; i < 100; i++) {
    const num = crypto.randomInt(1000, 10000);
    const reqId = `REQ-${num}`;
    const exists = await VerificationRequest.exists({ requestId: reqId });
    if (!exists) return reqId;
  }
  return `REQ-${Date.now().toString().slice(-5)}`;
}

async function resolveUser(req) {
  const userId = req.session?.userId || req.query.userId || req.body?.userId;
  if (!userId) return null;
  return User.findById(userId).select('-password');
}

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { role, fullName, orgName, licenseId, email, password, assignedZone } = req.body || {};

    if (!role || !fullName || !orgName || !licenseId || !email || !password) {
      return res.status(400).json({ message: 'Please fill in all fields' });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: email.trim().toLowerCase() },
        { licenseId: licenseId.trim() },
      ],
    });

    if (existingUser) {
      return res.status(409).json({ message: 'Email or License ID already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    let inspectorCode;
    let manufacturerCode;
    let ownerCode;

    if (isInspectorRole(role)) {
      inspectorCode = await generateUniqueInspectorCode();
    } else if (isManufacturerRole(role)) {
      manufacturerCode = await generateUniqueManufacturerCode();
    } else if (isOwnerRole(role)) {
      ownerCode = await generateUniqueOwnerCode();
    }

    const newUser = new User({
      role: role.trim(),
      fullName: fullName.trim(),
      orgName: orgName.trim(),
      licenseId: licenseId.trim(),
      inspectorCode,
      manufacturerCode,
      ownerCode,
      assignedZone: (assignedZone || '').trim(),
      email: email.trim().toLowerCase(),
      password: hashedPassword,
    });

    await newUser.save();

    if (req.session) {
      req.session.userId = newUser._id;
    }

    return res.status(201).json({
      message: 'Account created successfully!',
      redirectTo: getRedirectByRole(newUser.role),
      user: {
        id: newUser._id,
        role: newUser.role,
        fullName: newUser.fullName,
        orgName: newUser.orgName,
        inspectorCode: newUser.inspectorCode,
        manufacturerCode: newUser.manufacturerCode,
        ownerCode: newUser.ownerCode,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Email or License ID already exists' });
    }
    return res.status(500).json({ message: 'Something went wrong during signup' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { role, username, password } = req.body || {};

    if (!role || !username || !password) {
      return res.status(400).json({
        message: 'Please select a role and enter your ID/email and password',
      });
    }

    const identifier = username.trim();
    const cleanRole = role.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const user = await User.findOne({
      role: new RegExp(`^${cleanRole}$`, 'i'),
      $or: [
        { email: identifier.toLowerCase() },
        { licenseId: identifier },
        { inspectorCode: identifier },
        { manufacturerCode: identifier },
        { ownerCode: identifier },
      ],
    });

    if (!user) {
      return res.status(401).json({ message: 'Account not found or invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    if (req.session) {
      req.session.userId = user._id;
    }

    return res.status(200).json({
      message: 'Login successful!',
      redirectTo: getRedirectByRole(user.role),
      user: {
        id: user._id,
        role: user.role,
        fullName: user.fullName,
        orgName: user.orgName,
        inspectorCode: user.inspectorCode,
        manufacturerCode: user.manufacturerCode,
        ownerCode: user.ownerCode,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Something went wrong during login' });
  }
});

app.post('/api/applications/create', async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ message: 'Please log in or include userId first' });
    }

    const {
      applicantRole,
      licenseId,
      businessName,
      location,
      instrumentType,
      capacity,
      serialNo,
      modelNo,
      preferredDate,
      requestType,
      notes,
    } = req.body || {};

    const effectiveRole = (applicantRole || user.role || '').trim();
    const cleanSerial = (serialNo || '').trim();
    const cleanModel = (modelNo || '').trim();
    const cleanInstrument = (instrumentType || '').trim();

    if (!cleanInstrument || !cleanSerial || !cleanModel) {
      return res.status(400).json({
        message: 'Instrument type, serial number, and model number are required',
      });
    }

    let status = 'Pending';
    let autoVerified = false;
    let matchedManufacturerRequestId = '';

    if (isOwnerRole(effectiveRole)) {
      const escapedSerial = cleanSerial.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const escapedModel = cleanModel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const escapedInst = cleanInstrument.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      const similarMfgRequest = await VerificationRequest.findOne({
        applicantRole: { $regex: /^manufacturer$/i },
        $and: [
          {
            $or: [
              { serialNo: new RegExp(`^${escapedSerial}$`, 'i') },
              { modelNo: new RegExp(`^${escapedModel}$`, 'i') },
            ],
          },
          { instrumentType: new RegExp(escapedInst, 'i') },
        ],
      }).sort({ createdAt: -1 });

      if (similarMfgRequest) {
        status = 'Verified';
        autoVerified = true;
        matchedManufacturerRequestId = similarMfgRequest.requestId;
      }
    }

    const requestId = await generateUniqueRequestId();
    const todayStr = new Date().toISOString().slice(0, 10);

    const created = await VerificationRequest.create({
      requestId,
      applicantUserId: user._id,
      applicantRole: effectiveRole,
      licenseId: (licenseId || user.licenseId || '').trim(),
      businessName: (businessName || user.orgName || user.fullName || '').trim(),
      location: (location || user.assignedZone || '').trim(),
      instrumentType: cleanInstrument,
      capacity: (capacity || '').trim(),
      serialNo: cleanSerial,
      modelNo: cleanModel,
      preferredDate: (preferredDate || '').trim(),
      requestType: (requestType || 'Initial Verification').trim(),
      notes: (notes || '').trim(),
      status,
      autoVerified,
      matchedManufacturerRequestId,
      verificationDetails: autoVerified
        ? {
            inspectionDate: todayStr,
            remarks: `Auto-verified against manufacturer record ${matchedManufacturerRequestId}`,
            verifiedBy: 'System Auto-Match',
          }
        : undefined,
    });

    return res.status(201).json({
      message: autoVerified
        ? 'Similar manufacturer record found — application automatically verified!'
        : 'Verification application submitted as Pending!',
      application: created,
    });
  } catch (error) {
    console.error('Create application error:', error);
    return res.status(500).json({ message: 'Failed to submit verification application' });
  }
});

app.get('/api/inspector/dashboard', async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (isInspectorRole(user.role) && !user.inspectorCode) {
      user.inspectorCode = await generateUniqueInspectorCode();
      await user.save();
    }

    const allRequests = await VerificationRequest.find({}).sort({ createdAt: -1 });

    const pendingRequests = allRequests
      .filter((r) => r.status === 'Pending')
      .map((r) => ({
        requestId: r.requestId,
        businessName: r.businessName,
        instrumentType: r.instrumentType,
        serialNo: r.serialNo,
        location: r.location,
        status: r.status,
      }));

    const history = allRequests
      .filter((r) => r.status !== 'Pending')
      .map((r) => ({
        requestId: r.requestId,
        businessName: r.businessName,
        serialNo: r.serialNo,
        inspectionDate:
          r.verificationDetails?.inspectionDate ||
          r.preferredDate ||
          (r.updatedAt ? r.updatedAt.toISOString().slice(0, 10) : ''),
        status: r.status,
      }));

    const verifiedCount = allRequests.filter(
      (r) => r.status === 'Approved' || r.status === 'Verified'
    ).length;
    const rejectedCount = allRequests.filter((r) => r.status === 'Rejected').length;
    const pendingCount = pendingRequests.length;

    return res.status(200).json({
      user: {
        id: user._id,
        fullName: user.fullName,
        role: user.role,
        email: user.email,
        orgName: user.orgName,
        assignedZone: user.assignedZone || user.orgName,
        licenseId: user.licenseId,
        inspectorCode: user.inspectorCode || '',
      },
      stats: {
        totalInspected: verifiedCount + rejectedCount,
        pending: pendingCount,
        verified: verifiedCount,
        rejected: rejectedCount,
      },
      pendingRequests,
      history,
    });
  } catch (error) {
    console.error('Inspector dashboard error:', error);
    return res.status(500).json({ message: 'Failed to load inspector profile data' });
  }
});

app.post('/api/inspector/verify', async (req, res) => {
  try {
    const user = await resolveUser(req);
    const {
      requestId,
      serialNo,
      standardWeight,
      observedWeight,
      sealStatus,
      inspectionDate,
      remarks,
      status,
    } = req.body || {};

    if (!requestId) {
      return res.status(400).json({ message: 'Request ID is required' });
    }

    const requestDoc = await VerificationRequest.findOne({
      $or: [{ requestId: requestId.trim() }, ...(serialNo ? [{ serialNo: serialNo.trim() }] : [])],
    });

    if (!requestDoc) {
      return res.status(404).json({ message: 'Verification request not found' });
    }

    const finalStatus = status === 'Rejected' ? 'Rejected' : 'Approved';
    requestDoc.status = finalStatus;
    requestDoc.verificationDetails = {
      standardWeight: standardWeight || '',
      observedWeight: observedWeight || '',
      sealStatus: sealStatus || '',
      inspectionDate: inspectionDate || new Date().toISOString().slice(0, 10),
      remarks: remarks || '',
      verifiedBy: user ? user.inspectorCode || user.fullName : 'Inspector',
    };

    await requestDoc.save();

    return res.status(200).json({
      message: `Verification recorded as ${finalStatus}`,
      application: requestDoc,
    });
  } catch (error) {
    console.error('Inspector verify error:', error);
    return res.status(500).json({ message: 'Failed to save verification decision' });
  }
});

app.get('/api/manufacturer/dashboard', async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (isManufacturerRole(user.role) && !user.manufacturerCode) {
      user.manufacturerCode = await generateUniqueManufacturerCode();
      await user.save();
    }

    const myRequests = await VerificationRequest.find({ applicantUserId: user._id }).sort({
      createdAt: -1,
    });

    const applications = myRequests.map((r) => ({
      requestId: r.requestId,
      instrumentType: r.instrumentType,
      serialNo: r.serialNo,
      location: r.location,
      scheduledDate: r.preferredDate || (r.createdAt ? r.createdAt.toISOString().slice(0, 10) : ''),
      status: r.status,
    }));

    const history = myRequests
      .filter((r) => r.status !== 'Pending')
      .map((r) => ({
        requestId: r.requestId,
        instrumentType: r.instrumentType,
        serialNo: r.serialNo,
        inspectionDate:
          r.verificationDetails?.inspectionDate ||
          r.preferredDate ||
          (r.updatedAt ? r.updatedAt.toISOString().slice(0, 10) : ''),
        status: r.status,
      }));

    const pendingCount = myRequests.filter((r) => r.status === 'Pending').length;
    const verifiedCount = myRequests.filter(
      (r) => r.status === 'Approved' || r.status === 'Verified'
    ).length;
    const rejectedCount = myRequests.filter((r) => r.status === 'Rejected').length;

    return res.status(200).json({
      user: {
        id: user._id,
        fullName: user.fullName,
        role: user.role,
        email: user.email,
        orgName: user.orgName,
        assignedZone: user.assignedZone || user.orgName,
        licenseId: user.licenseId,
        manufacturerCode: user.manufacturerCode || '',
      },
      stats: {
        totalFiled: myRequests.length,
        pending: pendingCount,
        verified: verifiedCount,
        rejected: rejectedCount,
      },
      applications,
      history,
    });
  } catch (error) {
    console.error('Manufacturer dashboard error:', error);
    return res.status(500).json({ message: 'Failed to load manufacturer dashboard data' });
  }
});

app.get('/api/owner/dashboard', async (req, res) => {
  try {
    const user = await resolveUser(req);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (isOwnerRole(user.role) && !user.ownerCode) {
      user.ownerCode = await generateUniqueOwnerCode();
      await user.save();
    }

    const myRequests = await VerificationRequest.find({ applicantUserId: user._id }).sort({
      createdAt: -1,
    });

    const applications = myRequests.map((r) => ({
      requestId: r.requestId,
      instrumentType: r.instrumentType,
      serialNo: r.serialNo,
      location: r.location,
      scheduledDate: r.preferredDate || (r.createdAt ? r.createdAt.toISOString().slice(0, 10) : ''),
      status: r.status,
    }));

    const history = myRequests
      .filter((r) => r.status !== 'Pending')
      .map((r) => ({
        requestId: r.requestId,
        instrumentType: r.instrumentType,
        serialNo: r.serialNo,
        inspectionDate:
          r.verificationDetails?.inspectionDate ||
          r.preferredDate ||
          (r.updatedAt ? r.updatedAt.toISOString().slice(0, 10) : ''),
        status: r.status,
      }));

    const pendingCount = myRequests.filter((r) => r.status === 'Pending').length;
    const verifiedCount = myRequests.filter(
      (r) => r.status === 'Approved' || r.status === 'Verified'
    ).length;
    const rejectedCount = myRequests.filter((r) => r.status === 'Rejected').length;

    return res.status(200).json({
      user: {
        id: user._id,
        fullName: user.fullName,
        role: user.role,
        email: user.email,
        orgName: user.orgName,
        assignedZone: user.assignedZone || user.orgName,
        licenseId: user.licenseId,
        ownerCode: user.ownerCode || '',
      },
      stats: {
        totalFiled: myRequests.length,
        pending: pendingCount,
        verified: verifiedCount,
        rejected: rejectedCount,
      },
      applications,
      history,
    });
  } catch (error) {
    console.error('Owner dashboard error:', error);
    return res.status(500).json({ message: 'Failed to load factory owner dashboard data' });
  }
});

module.exports = app;