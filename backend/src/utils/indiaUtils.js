const INR_STATES = {
  'AP': 'Andhra Pradesh', 'AR': 'Arunachal Pradesh', 'AS': 'Assam', 'BR': 'Bihar',
  'CT': 'Chhattisgarh', 'GA': 'Goa', 'GJ': 'Gujarat', 'HR': 'Haryana',
  'HP': 'Himachal Pradesh', 'JH': 'Jharkhand', 'KA': 'Karnataka', 'KL': 'Kerala',
  'MP': 'Madhya Pradesh', 'MH': 'Maharashtra', 'MN': 'Manipur', 'ML': 'Meghalaya',
  'MZ': 'Mizoram', 'NL': 'Nagaland', 'OR': 'Odisha', 'PB': 'Punjab',
  'RJ': 'Rajasthan', 'SK': 'Sikkim', 'TN': 'Tamil Nadu', 'TG': 'Telangana',
  'TR': 'Tripura', 'UK': 'Uttarakhand', 'UP': 'Uttar Pradesh', 'WB': 'West Bengal',
  'AN': 'Andaman and Nicobar Islands', 'CH': 'Chandigarh', 'DH': 'Dadra and Nagar Haveli',
  'DD': 'Daman and Diu', 'DL': 'Delhi', 'JK': 'Jammu and Kashmir', 'LA': 'Ladakh',
  'LD': 'Lakshadweep', 'PY': 'Puducherry'
};

const PINCODE_RANGES = {
  'AP': [[500000, 535999]], 'AR': [[790000, 792999]], 'AS': [[780000, 788999]],
  'BR': [[800000, 855999]], 'CT': [[490000, 497999]], 'GA': [[403000, 403999]],
  'GJ': [[360000, 396999]], 'HR': [[121000, 136999]], 'HP': [[171000, 177999]],
  'JH': [[810000, 835999]], 'KA': [[560000, 591999]], 'KL': [[670000, 695999]],
  'MP': [[450000, 488999]], 'MH': [[400000, 445999]], 'MN': [[795000, 795999]],
  'ML': [[793000, 794999]], 'MZ': [[796000, 796999]], 'NL': [[797000, 798999]],
  'OR': [[751000, 770999]], 'PB': [[140000, 160999]], 'RJ': [[301000, 345999]],
  'SK': [[737000, 737999]], 'TN': [[600000, 643999]], 'TG': [[500000, 509999]],
  'TR': [[799000, 799999]], 'UK': [[244000, 263999]], 'UP': [[201000, 285999]],
  'WB': [[700000, 743999]], 'AN': [[744000, 744999]], 'CH': [[160000, 160999]],
  'DL': [[110000, 110099]], 'JK': [[180000, 194999]], 'PY': [[605000, 605999]],
  'LD': [[682000, 682999]]
};

function validatePincode(pincode) {
  const pin = String(pincode).trim();
  if (!/^\d{6}$/.test(pin)) return { valid: false, error: 'Pincode must be 6 digits' };

  const pinNum = parseInt(pin);
  for (const [state, ranges] of Object.entries(PINCODE_RANGES)) {
    for (const [min, max] of ranges) {
      if (pinNum >= min && pinNum <= max) {
        return { valid: true, state, stateName: INR_STATES[state], pincode: pin };
      }
    }
  }
  return { valid: false, error: 'Invalid Indian pincode' };
}

function formatINR(amount) {
  const num = parseFloat(amount) || 0;
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function usdToInr(usd) {
  return Math.round(parseFloat(usd) * 83.5);
}

module.exports = { validatePincode, formatINR, usdToInr, INR_STATES, PINCODE_RANGES };
