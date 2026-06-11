const db = require('../config/database');

exports.submitKYC = async (req, res) => {
  try {
    const { idType, idNumber, fullName, dateOfBirth } = req.body;

    if (!['aadhaar', 'pan'].includes(idType)) {
      return res.status(400).json({ error: 'Invalid ID type. Must be aadhaar or pan.' });
    }

    // Validate format
    if (idType === 'aadhaar' && !/^\d{12}$/.test(idNumber.replace(/\s/g, ''))) {
      return res.status(400).json({ error: 'Aadhaar must be 12 digits' });
    }
    if (idType === 'pan' && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(idNumber.toUpperCase())) {
      return res.status(400).json({ error: 'Invalid PAN format. Example: ABCDE1234F' });
    }

    // In production: integrate with DigiLocker or UIDAI API
    // For now, store and mark as pending verification

    await db.query(
      `UPDATE users SET kyc_status = 'pending', kyc_type = $1, kyc_id_number = $2, kyc_name = $3, kyc_dob = $4, updated_at = datetime('now') WHERE id = $5`,
      [idType, idNumber.slice(-4), fullName, dateOfBirth, req.user.id]
    );

    res.json({
      success: true,
      message: 'KYC documents submitted for verification',
      status: 'pending',
      verificationTime: '24-48 hours'
    });
  } catch (err) {
    res.status(500).json({ error: 'KYC submission failed.' });
  }
};

exports.getKYCStatus = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT kyc_status, kyc_type, kyc_id_number FROM users WHERE id = $1',
      [req.user.id]
    );
    res.json(result.rows[0] || { kyc_status: 'not_submitted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch KYC status.' });
  }
};

exports.verifyAWBI = async (req, res) => {
  try {
    const { awbiNumber, kennelName, kennelAddress, licenseDocumentUrl } = req.body;

    if (!awbiNumber || !kennelName) {
      return res.status(400).json({ error: 'AWBI number and kennel name are required.' });
    }

    // AWBI format: AWBI/STATE/YEAR/XXXX
    const isValidFormat = /^AWBI\/[A-Z]{2,3}\/\d{4}\/\d{3,6}$/.test(awbiNumber.toUpperCase());

    await db.query(
      `UPDATE seller_profiles SET 
       business_license = $1, business_name = $2, verification_status = $3, updated_at = datetime('now')
       WHERE user_id = $4`,
      [awbiNumber.toUpperCase(), kennelName, isValidFormat ? 'pending_review' : 'invalid_format', req.user.id]
    );

    await db.query(
      `UPDATE users SET location = COALESCE($1, location) WHERE id = $2`,
      [kennelAddress, req.user.id]
    );

    res.json({
      success: true,
      message: isValidFormat
        ? 'AWBI registration submitted. Verification in 2-3 business days.'
        : 'AWBI number format appears invalid. Expected: AWBI/STATE/YEAR/XXXX',
      status: isValidFormat ? 'pending_review' : 'format_error'
    });
  } catch (err) {
    res.status(500).json({ error: 'AWBI verification failed.' });
  }
};
