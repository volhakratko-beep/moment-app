// All tips. DRAFTS: a doctor or dietitian has not reviewed these texts yet.
// Review sheet: npm run tips-review
//
// state: which answers the tip is for (see tipState in logic.js)
// days:  [first, last] day after the dose, 0 = dose day; 99 = until the next dose
// why:   ends the sentence "You noted ... on day N after your dose, and ..."
// if:    optional extra condition on today's answers
const EARLY = [0, 2], MID = [3, 4], LATE = [5, 99];
const tip = (id, state, days, art, title, why, cond) => ({ id, state, days, art, title, why, if:cond });

export const TIPS = [
  // moderate or severe nausea
  tip('small-bland', 'nausea', [0, 4], 'bowl', 'Eat small, bland meals and sip water slowly through the day', 'small amounts are often easier on your stomach'),
  tip('cool-food', 'nausea', EARLY, 'bowl', 'Try cool or room-temperature food today', 'it smells less, and strong smells can make nausea feel worse'),
  tip('sit-up', 'nausea', EARLY, 'sun', 'Sit upright for a while after you eat', 'lying down soon after a meal can make nausea worse'),
  tip('dry-snack', 'nausea', EARLY, 'bowl', 'Keep plain crackers or toast nearby', 'a few plain bites can be easier than a full meal'),
  tip('skip-greasy', 'nausea', MID, 'bowl', 'Leave fried and rich food for another day', 'fatty food tends to stay in the stomach longer'),
  tip('half-portion', 'nausea', MID, 'bowl', 'Start with half a portion, then pause', 'stopping early can be kinder to your stomach'),
  tip('water-sips', 'nausea', LATE, 'glass', 'Take a few sips of water every half hour', 'little and often is easier than a full glass'),
  tip('note-food', 'nausea', LATE, 'bowl', 'Note what you ate before the nausea began', 'a pattern is useful to share with your doctor'),

  // very low appetite
  tip('protein-first', 'appetite', [0, 4], 'egg', 'Aim for protein first: a yogurt or an egg counts', 'it helps to start with the food that gives you the most'),
  tip('soup', 'appetite', EARLY, 'bowl', 'If food feels like too much, try a smoothie or soup', 'something you can sip is often easier than a plate of food'),
  tip('by-the-clock', 'appetite', EARLY, 'egg', 'Eat something small at your usual mealtimes', 'hunger signals can be quiet at this point'),
  tip('protein-snack', 'appetite', MID, 'egg', 'Add one protein snack, such as cheese or hummus', 'a small snack can fill the gap without a big meal'),
  tip('one-you-like', 'appetite', MID, 'bowl', 'Pick one food you still enjoy and start there', 'a familiar taste makes the first bites easier'),
  tip('one-real-meal', 'appetite', LATE, 'bowl', 'Plan one proper meal today, at a time that suits you', 'one planned meal is easier than deciding all day'),
  tip('freezer', 'appetite', LATE, 'bowl', 'Put two easy meals in the freezer for next week', 'they will be ready if your appetite dips after your next dose'),

  // low or very low energy
  tip('short-rest', 'energy', EARLY, 'moon', 'Plan one short rest this afternoon', 'the first days after a dose can feel slower'),
  tip('one-thing', 'energy', EARLY, 'sun', 'Choose one thing that matters today. The rest can wait', 'doing less for a day or two is fine'),
  tip('walk', 'energy', [3, 99], 'path', 'A 10-minute walk after lunch can lift your energy', 'a short, easy walk can be a gentle boost'),
  tip('small-bite', 'energy', MID, 'egg', 'Have something small if you have not eaten for a while', 'eating very little can leave you tired'),
  tip('daylight', 'energy', MID, 'sun', 'Step outside for ten minutes of daylight', 'daylight and fresh air can help you feel more awake'),
  tip('early-night', 'energy', LATE, 'moon', 'Go to bed 30 minutes earlier tonight', 'a little more sleep can make tomorrow easier'),
  tip('stretch', 'energy', LATE, 'sun', 'Do five minutes of easy stretching', 'light movement can wake you up without wearing you out'),

  // none of the above
  tip('light-meals', 'good', EARLY, 'bowl', 'Keep meals light today, even if you feel fine', 'nausea can still appear in the first days'),
  tip('water-bottle', 'good', EARLY, 'glass', 'Keep a bottle of water where you can see it', 'it is easy to drink less when you eat less', a => a.water <= 2),
  tip('regular-meals', 'good', [0, 99], 'sun', "You're doing great. Keep your meals regular today", 'a steady routine is all you need today'),
  tip('add-veg', 'good', MID, 'bowl', 'Add a vegetable or some wholegrain to one meal', 'fibre helps digestion, which can slow down on this medication'),
  tip('longer-walk', 'good', MID, 'path', 'Enjoy a slightly longer walk today', 'a better day is a good time to move a little more'),
  tip('strength', 'good', LATE, 'path', 'Try ten minutes of light strength exercises', 'they help you keep muscle while your weight changes'),
  tip('easy-shop', 'good', LATE, 'egg', 'Buy a few easy foods before your next dose', 'your future self will be glad they are there'),
];
