export const formatINR = (amount) => {
  const num = parseFloat(amount) || 0;
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

export const usdToInr = (usd) => {
  return Math.round(parseFloat(usd) * 83.5);
};

export const INDIAN_LOCATIONS = [
  'Mumbai, Maharashtra', 'Delhi NCR', 'Bangalore, Karnataka', 'Chennai, Tamil Nadu',
  'Kolkata, West Bengal', 'Hyderabad, Telangana', 'Pune, Maharashtra', 'Ahmedabad, Gujarat',
  'Jaipur, Rajasthan', 'Lucknow, Uttar Pradesh', 'Kochi, Kerala', 'Chandigarh',
  'Indore, Madhya Pradesh', 'Bhopal, Madhya Pradesh', 'Nagpur, Maharashtra',
  'Visakhapatnam, Andhra Pradesh', 'Coimbatore, Tamil Nadu', 'Patna, Bihar',
  'Guwahati, Assam', 'Bhubaneswar, Odisha'
];

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Chandigarh', 'Puducherry', 'Jammu & Kashmir'
];
