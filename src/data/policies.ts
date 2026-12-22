// Policies and procedures published on /policies/. The PDFs live in
// public/documents/ (served at /documents/<file>). To add or replace one:
// 1. Check the document has no personal details (names, addresses, signatures)
//    and that its file properties name only Sea Shore Housing.
// 2. Copy the PDF into public/documents/ with a lower-case, hyphenated name.
// 3. Add or update its line below, with its page count and size in KB.
//    tests/policies.test.ts checks every file exists and its size matches.
// The editable Word versions stay on the shared drive, not on the website.

export type PolicyDoc = {
  file: string;
  title: string;
  summary: string;
  pages: number;
  /** File size in KB, as shown on the page. tests/policies.test.ts checks it. */
  kb: number;
  group: 'residents' | 'how-we-work';
};

export const policyGroups = {
  residents: 'For residents and people applying',
  'how-we-work': 'How we work',
} as const;

export const policies: PolicyDoc[] = [
  { file: 'customer-handbook.pdf', title: 'Customer handbook', summary: 'Moving in, house rules, rent and Housing Benefit, repairs, safety, complaints and moving on.', pages: 15, kb: 509, group: 'residents' },
  { file: 'referral-initial-assessment-and-allocation-policy.pdf', title: 'Referral, initial assessment and allocation policy', summary: 'How referrals are made, who is eligible, how we assess needs and allocate rooms, and how to appeal.', pages: 3, kb: 283, group: 'residents' },
  { file: 'complaints-policy-and-procedure.pdf', title: 'Complaints policy and procedure', summary: 'How to complain, the two stages and timescales, and where to go for independent advice.', pages: 3, kb: 283, group: 'residents' },
  { file: 'safeguarding-policy.pdf', title: 'Safeguarding policy', summary: 'How we protect children and adults at risk, and who to contact in Birmingham with a concern.', pages: 3, kb: 272, group: 'residents' },
  { file: 'anti-social-behaviour-policy.pdf', title: 'Anti-social behaviour policy', summary: 'How to report anti-social behaviour, how quickly we respond and the action we can take.', pages: 4, kb: 285, group: 'residents' },
  { file: 'harassment-policy.pdf', title: 'Harassment policy', summary: 'How to report harassment and how we support people and respond.', pages: 3, kb: 278, group: 'residents' },
  { file: 'arrears-policy.pdf', title: 'Arrears policy', summary: 'How we help prevent rent arrears, support people who fall behind, and the right to appeal.', pages: 4, kb: 282, group: 'residents' },
  { file: 'income-management-policy.pdf', title: 'Income management policy', summary: 'How rent and charges are collected and the financial support available.', pages: 3, kb: 274, group: 'residents' },
  { file: 'data-protection-policy.pdf', title: 'Data protection policy', summary: 'How we handle personal information, your data rights and how to raise a concern.', pages: 4, kb: 287, group: 'how-we-work' },
  { file: 'equality-and-diversity-policy.pdf', title: 'Equality and diversity policy', summary: 'Our commitment to fair treatment, inclusion and reasonable adjustments.', pages: 3, kb: 276, group: 'how-we-work' },
  { file: 'health-and-safety-policy.pdf', title: 'Health and safety policy', summary: 'How we keep homes and workplaces safe, and how incidents are reported.', pages: 3, kb: 283, group: 'how-we-work' },
  { file: 'whistleblowing-policy.pdf', title: 'Whistleblowing policy', summary: 'How staff and others can raise serious concerns safely, and the protection they have.', pages: 3, kb: 284, group: 'how-we-work' },
];
