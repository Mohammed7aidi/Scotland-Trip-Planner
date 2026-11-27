// Demonstration data based on the original static page:
// a 72-hour castle weekend, $8,000 of planned spending under a $10,000 limit.
// Costs are sample numbers for the demo, not real travel quotes.

import { newId } from '../lib/id.js';

export function createSampleTrip() {
  const now = new Date().toISOString();
  const a = (day, time, name, location, category) => ({ id: newId(), day, time, name, location, category });
  const e = (category, description, dollars) => ({ id: newId(), category, description, amountCents: dollars * 100 });
  const p = (label, packed = false) => ({ id: newId(), label, packed });

  return {
    id: newId(),
    name: 'Highlands Castle Weekend',
    spendingLimitCents: 1_000_000,
    startDate: '',
    activities: [
      a('thu', '10:30', 'Edinburgh Castle tour', 'Castlehill, Edinburgh', 'castle'),
      a('thu', '13:00', 'Lunch on the Royal Mile', 'Royal Mile, Edinburgh', 'dining'),
      a('thu', '15:30', "Holyrood Palace & Arthur's Seat walk", 'Holyrood, Edinburgh', 'outdoors'),
      a('thu', '19:30', 'Dinner at The Witchery', 'Castlehill, Edinburgh', 'dining'),
      a('fri', '08:30', 'Drive to Stirling', 'M9, Stirling', 'transport'),
      a('fri', '10:00', 'Stirling Castle', 'Castle Esplanade, Stirling', 'castle'),
      a('fri', '14:00', 'National Wallace Monument', 'Abbey Craig, Stirling', 'sightseeing'),
      a('fri', '18:30', 'Check in to Highland castle hotel', 'Loch Ness, Inverness', 'transport'),
      a('sat', '09:30', 'Urquhart Castle', 'Loch Ness, Drumnadrochit', 'castle'),
      a('sat', '12:00', 'Loch Ness boat cruise', 'Clansman Harbour, Drumnadrochit', 'sightseeing'),
      a('sat', '16:00', 'Eilean Donan Castle', 'Dornie, Kyle of Lochalsh', 'castle'),
    ],
    expenses: [
      e('lodging', 'Edinburgh hotel, Thursday night', 1400),
      e('lodging', 'Highland castle hotel, Fri & Sat nights', 3200),
      e('food', 'Restaurants and cafés', 1100),
      e('food', 'Afternoon tea', 150),
      e('activities', 'Private castle tour guide', 900),
      e('activities', 'Castle tickets and Loch Ness cruise', 250),
      e('shopping', 'Tartan and cashmere', 650),
      e('shopping', 'Souvenirs and gifts', 350),
    ],
    packing: [
      p('Passport', true),
      p('Waterproof jacket', true),
      p('Warm layers and a wool sweater'),
      p('Comfortable walking shoes', true),
      p('UK plug adapter (Type G)'),
      p('Compact umbrella'),
      p('Camera and charger'),
      p('Printed hotel confirmations'),
    ],
    createdAt: now,
    updatedAt: now,
  };
}
