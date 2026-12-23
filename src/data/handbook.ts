// Restated from public/documents/customer-handbook.pdf (revised December 2026).
// Change these only when the handbook changes.
export const handbook = '/documents/customer-handbook.pdf';

export const mission = 'To create long-term stability and independence for vulnerable individuals by providing safe, supportive housing.';

export const services = [
  'Safe and affordable accommodation.',
  'Personalised support to promote independence and wellbeing.',
  'Support with benefits, budgeting, health appointments, training and employment opportunities where appropriate.',
  'Move-on support to help residents prepare for more independent accommodation.',
];

export const homeTypes = ['Shared accommodation.', 'Self-contained apartments, where available.', 'Two and three-bedroom houses, where available.'];

export const houseRules = [
  ['No weapons', 'Weapons, or items meant to be used as weapons, are not allowed in the property.'],
  ['No violence or threats', 'Violence, threats, intimidation or serious aggression will not be tolerated.'],
  ['No drugs, alcohol or smoking', 'Illicit substances, alcohol and smoking are not allowed in our properties.'],
  ['Pets and visitors need permission', 'Not allowed without our written permission, unless your agreement says otherwise.'],
  ['Fire safety', 'Follow fire instructions, keep escape routes clear and leave at once when the alarm sounds.'],
  ['Respect others', 'Do not harass, threaten, discriminate against or deliberately disturb residents, neighbours, staff or visitors.'],
  ['Look after the property', 'No deliberate or reckless damage. Report damage straight away.'],
  ['Take part in support', 'Keep to your agreed support. Repeatedly missing it may lead to warnings.'],
] as const;

export const repairTargets = [
  ['Emergency', 'Report it immediately. We aim to respond the same day, or arrange urgent attendance if there is a serious safety risk.'],
  ['Urgent', 'Normally 1 to 3 working days, for problems that need prompt attention, such as serious drainage issues.'],
  ['Routine', 'Normally within 15 working days, depending on access, parts and contractors.'],
] as const;

export const supportAreas = [
  { icon: 'home', title: 'Looking after your home', text: 'Looking after your home and building a cleaning routine.' },
  { icon: 'pound', title: 'Bills and benefits', text: 'Budgeting, bills and understanding benefit or Housing Benefit requests.' },
  { icon: 'medical', title: 'Healthcare', text: 'Getting to a GP, dentist, mental health, substance misuse or other health service.' },
  { icon: 'growth', title: 'Daily living skills', text: 'Confidence, daily living skills and positive routines.' },
  { icon: 'training', title: 'Work and training', text: 'Training, volunteering, getting ready for work and community activities.' },
  { icon: 'key', title: 'Moving on', text: 'Preparing to move on to more independent living.' },
] as const;

export const movingIn = [
  ['Payments', 'Talk through how any rent and your weekly service charge will be paid and set up the agreed method.'],
  ['Documents', 'Bring identification, benefit or income details and anything else needed for your accommodation or Housing Benefit claim.'],
  ['Agreement', 'Read your signed agreement and house rules, and keep a copy.'],
  ['Support', 'Meet your support worker and agree your first support plan and goals.'],
  ['Fire safety', 'Read the fire notice, find your nearest exit and the assembly point.'],
  ['Change of address', 'Tell your bank, DWP or Universal Credit, employer, DVLA, GP and dentist where needed.'],
  ['Contents insurance', 'Consider insuring your own belongings. We do not insure them.'],
  ['Electoral register', 'If you are eligible, register at your new address on GOV.UK.'],
  ['Emergency contact', 'Give us up-to-date emergency contact details if you can.'],
] as const;

export const moveOn = [
  'Talking about the kind of home you want next, and what is realistic.',
  'Understanding social housing, private renting and other routes.',
  'Help with housing applications, documents and appointments.',
  'Budgeting for rent, bills, food and travel.',
  'Cooking, cleaning, shopping and running a home.',
  'Training, volunteering and work.',
  'Keeping health, benefit and community support going after you move.',
];

export const movingOut = [
  ['Give notice', 'Follow the notice period in your signed agreement. It can differ between licences and tenancies.'],
  ['Tell your support worker early', 'So move-on help and benefit changes can be planned.'],
  ['Return your keys', 'To the office, or arrange collection. Do not pass them to anyone else.'],
  ['Settle any charges', 'Talk to us about anything outstanding.'],
  ['Clear your room', 'Take your belongings and rubbish and leave the room in reasonable condition.'],
  ['Tell others', 'Let Universal Credit, the council and others know your new address.'],
] as const;
