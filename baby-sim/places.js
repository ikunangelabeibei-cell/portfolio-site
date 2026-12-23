// What the parent typed about the place decides the background; anything unknown stays in the child's own room. The first match wins.
export const PLACES = [
  ['restaurant', /\b(restaurant|cafe|diner|coffee shop|fast food|food court)\b|café/i],
  ['store', /\b(grocer(y|ies)|supermarket|stores?|shop(ping)?|mall|check-?out|market|target|walmart|costco)\b/i],
  ['car', /\b(car|driving|back ?seat|car ?seat|minivan)\b/i],
  ['school', /\b(school|daycare|day care|preschool|kindergarten|pick-?up|classroom)\b/i],
  ['room', /\b(bedroom|nursery|crib|cot|in bed)\b|(\bown|\b(his|her|their)|[’']s) room\b/i],
  ['kitchen', /\b(kitchen|(dining|dinner|breakfast) table|high ?chair)\b/i],
  ['playground', /\b(playground|slides?|swings?|sandbox|play (area|place)|amusement park)\b/i],
  ['clinic', /\b(doctor|clinic|hospital|dentist|pediatrician|check-?up|vaccin\w*)\b/i],
  ['bath', /\b(bath(room|tub|time)?|toilet|potty|shower|tub|washroom)\b/i],
  ['park', /\b(park|outside|outdoors|yard|picnic|sidewalk|street|walk|beach|trail|neighborhood)\b/i],
  ['hall', /\b(hallway|entryway|front door|doorway|by the door|leaving the house|(putting on|getting) (his |her |their )?shoes)\b/i],
  ['living', /\b(living room|family room|sofa|couch|home|house|grandma|grandpa|grandparents|relatives?)\b/i],
];
export const knownPlace = text => PLACES.find(([, r]) => r.test(String(text || '')))?.[0] || null;
export const placeFor = text => knownPlace(text) || 'room';
