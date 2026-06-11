const { validatePincode } = require('../utils/indiaUtils');

const COURIERS = [
  { id: 'petexpress', name: 'PetExpress Logistics', type: 'specialized', rating: 4.5, pricePerKm: 12, minCharge: 500, features: ['AC vehicle', 'Pet handler', 'Live tracking'] },
  { id: 'pawtransport', name: 'PawTransport India', type: 'specialized', rating: 4.3, pricePerKm: 10, minCharge: 400, features: ['Crate provided', 'Water stops', 'Photo updates'] },
  { id: 'delhivery_pets', name: 'Delhivery PetSafe', type: 'partner', rating: 4.1, pricePerKm: 8, minCharge: 350, features: ['Network coverage', 'Insurance included'] },
  { id: 'bluedart_animal', name: 'BlueDart Animal Express', type: 'premium', rating: 4.7, pricePerKm: 15, minCharge: 800, features: ['Priority handling', 'Temperature controlled', 'Vet on call'] }
];

exports.getQuotes = async (req, res) => {
  try {
    const { fromPincode, toPincode, petSpecies, petWeight } = req.body;

    const from = validatePincode(fromPincode);
    const to = validatePincode(toPincode);

    if (!from.valid) return res.status(400).json({ error: 'Invalid origin pincode' });
    if (!to.valid) return res.status(400).json({ error: 'Invalid destination pincode' });

    // Estimate distance (simplified)
    const estimatedDistance = Math.abs(parseInt(fromPincode) - parseInt(toPincode)) / 100 + 50;
    const weight = parseFloat(petWeight) || 5;

    const quotes = COURIERS.map(c => {
      let price = Math.max(c.minCharge, Math.round(estimatedDistance * c.pricePerKm));
      if (weight > 15) price = Math.round(price * 1.3);
      if (petSpecies === 'dog') price = Math.round(price * 1.1);

      return {
        courierId: c.id,
        courierName: c.name,
        type: c.type,
        rating: c.rating,
        price,
        priceFormatted: `₹${price.toLocaleString('en-IN')}`,
        estimatedDays: Math.ceil(estimatedDistance / 300),
        features: c.features,
        pickupDate: new Date(Date.now() + 2 * 86400000).toLocaleDateString('en-IN'),
        insuranceIncluded: true
      };
    }).sort((a, b) => a.price - b.price);

    res.json({
      from: from.stateName,
      to: to.stateName,
      estimatedDistance: `${Math.round(estimatedDistance)} km`,
      quotes,
      petTransportNote: 'All carriers are certified for live animal transport as per Animal Welfare Board guidelines.'
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to get logistics quotes.' });
  }
};

exports.bookTransport = async (req, res) => {
  try {
    const { courierId, orderId, fromAddress, toAddress, petDetails } = req.body;
    const bookingId = `TRN_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    const courier = COURIERS.find(c => c.id === courierId);
    if (!courier) return res.status(400).json({ error: 'Invalid courier' });

    res.json({
      bookingId,
      courierName: courier.name,
      status: 'confirmed',
      trackingUrl: `https://track.petsphere.in/${bookingId}`,
      pickupScheduled: new Date(Date.now() + 2 * 86400000).toLocaleDateString('en-IN'),
      contactNumber: '+91-9876543210',
      instructions: 'Please keep vaccination certificate and health card ready at pickup time.'
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to book transport.' });
  }
};
