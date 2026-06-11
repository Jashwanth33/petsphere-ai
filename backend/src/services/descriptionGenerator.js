const db = require('../config/database');

const breedDescriptions = {
  'golden retriever': 'Friendly, intelligent, and devoted. Golden Retrievers are serious workers at hunting and field work, and are natural family companions.',
  'labrador': 'Labs are friendly, outgoing, and active companions who have more than enough affection to go around for a family looking for a medium-to-large dog.',
  'german shepherd': 'Large, agile, and muscular dogs of noble spirit and high intelligence. Loyal, courageous, and versatile.',
  'persian': 'Persian cats are sweet, gentle, and quiet. They love to lounge and be pampered, making them perfect indoor companions.',
  'beagle': 'Beagles are happy-go-lucky and friendly. Their compact size and even temper make them excellent family dogs.',
  'pug': 'Pugs are charming, mischievous, and loving. They are small but have big personalities and adapt well to any living situation.',
  'indie': 'Indian Pariah Dogs are highly intelligent, loyal, and low-maintenance. They are naturally healthy and well-adapted to Indian climate.',
  'rottweiler': 'Robust and powerful, Rottweilers are confident guardians with a calm demeanor. Loyal and protective of their family.',
  'husky': 'Siberian Huskies are friendly, mischievous, and outgoing. Known for their striking blue eyes and thick double coat.',
  'corgi': 'Corgis are smart, alert, and affectionate. Despite their short legs, they are athletic and love to play.',
  'siamese': 'Siamese cats are social, vocal, and intelligent. They form strong bonds with their owners and enjoy interactive play.',
  'maine coon': 'Maine Coons are gentle giants with playful personalities. They are known for their intelligence and dog-like behavior.'
};

function generateDescription(pet) {
  const { name, species, breed, gender, age_months, vaccination_status, color, weight, is_neutered } = pet;

  const breedKey = (breed || '').toLowerCase();
  const baseDesc = breedDescriptions[breedKey] || `${species === 'cat' ? 'A wonderful feline' : 'A lovable canine'} companion looking for a forever home.`;

  const ageText = age_months
    ? age_months < 6 ? `${age_months} months old ${age_months < 3 ? 'puppy/kitten' : 'young one'}`
    : age_months < 12 ? `${age_months} months old adolescent`
    : `${Math.floor(age_months / 12)} year${Math.floor(age_months / 12) > 1 ? 's' : ''} old`
    : 'Age not specified';

  const genderText = gender === 'male' ? 'handsome boy' : gender === 'female' ? 'beautiful girl' : '';

  const healthParts = [];
  if (vaccination_status === 'fully_vaccinated') healthParts.push('fully vaccinated');
  else if (vaccination_status === 'partially_vaccinated') healthParts.push('partially vaccinated (first shots done)');
  if (is_neutered) healthParts.push('neutered/spayed');
  if (weight) healthParts.push(`weighs ${weight} kg`);

  const colorText = color ? `Lovely ${color.toLowerCase()} coat.` : '';

  const description = `${name} is a ${ageText} ${genderText} ${breed || species}.

${baseDesc}

${colorText}

Health Status: ${healthParts.length > 0 ? healthParts.join(', ') : 'Health information pending'}.

${name} is looking for a loving home where they can thrive and bring joy to the family. All health documents and vaccination records are available for verification.`;

  return description.trim();
}

async function generateAndSaveDescription(petId) {
  try {
    const pet = await db.query('SELECT * FROM pets WHERE id = $1', [petId]);
    if (pet.rows.length === 0) return null;

    const description = generateDescription(pet.rows[0]);

    await db.query('UPDATE pets SET description = $1, updated_at = datetime(\'now\') WHERE id = $2', [description, petId]);

    await db.query(
      `UPDATE marketplace_listings SET description = $1, updated_at = datetime('now') WHERE pet_id = $2`,
      [description, petId]
    );

    return description;
  } catch (err) {
    console.error('Description generation error:', err);
    return null;
  }
}

module.exports = { generateDescription, generateAndSaveDescription, breedDescriptions };
