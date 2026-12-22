// Other organisations’ phone numbers. Each was read on that organisation’s own
// website on 22 December 2026: check `source` again before changing one, and
// update `checkedOn` when they have all been checked.
export const checkedOn = { iso: '2026-12-22', label: '22 December 2026' };

export type Line = { name: string; number: string; when: string; source: string };

const council = 'https://www.birmingham.gov.uk/info/20207/homelessness_and_temporary_accommodation/1196/i_need_accommodation_now';
const safeguarding = 'https://www.birmingham.gov.uk/info/20018/adult_social_care/111/report_possible_abuse_or_neglect_of_an_adult_with_care_and_support_needs';

export const tel = (number: string) => `tel:${number.replace(/ /g, '')}`;

export const homeless: Line[] = [
  { name: 'Birmingham City Council, housing advice', number: '0121 303 7410', when: 'Monday to Friday, 9am to 5pm. Choose option 3.', source: council },
  { name: 'Council out of hours, age 18 or over', number: '0121 303 2296', when: 'Evenings and weekends.', source: council },
  { name: 'Council out of hours, age 17 or under', number: '0121 675 4806', when: 'Evenings and weekends.', source: council },
  { name: 'St Basils, age 24 or under with no children', number: '0300 303 0099', when: 'Youth homelessness support.', source: 'https://stbasils.org.uk/get-help/' },
];

export const abuse: Line[] = [
  { name: 'National Domestic Abuse Helpline (Refuge)', number: '0808 2000 247', when: 'Free, 24 hours a day.', source: 'https://www.nationaldahelpline.org.uk/' },
  { name: 'Men’s Advice Line, for men experiencing domestic abuse', number: '0808 801 0327', when: 'Free. Monday to Friday, 10am to 5pm.', source: 'https://mensadviceline.org.uk/' },
  { name: 'Birmingham Domestic Abuse Homelessness Hub (with Cranstoun)', number: '0121 464 7297', when: 'Help to find a safe place to stay.', source: council },
];

export const adultSafeguarding: Line[] = [
  { name: 'Birmingham Adult Social Care, safeguarding', number: '0121 303 1234', when: 'To report abuse or neglect of an adult who needs care and support.', source: safeguarding },
  { name: 'Adult Social Care, out of hours', number: '0121 464 9001', when: 'Evenings and weekends.', source: safeguarding },
];

export const wellbeing: Line[] = [
  { name: 'Samaritans', number: '116 123', when: 'Free, day or night, every day of the year.', source: 'https://www.samaritans.org/how-we-can-help/contact-samaritan/' },
  { name: 'NHS 111', number: '111', when: 'Urgent mental health help: choose the mental health option.', source: 'https://www.nhs.uk/nhs-services/mental-health-services/where-to-get-urgent-help-for-mental-health/' },
  { name: 'Police, when it is not an emergency', number: '101', when: 'To report a crime that is not happening now.', source: 'https://www.gov.uk/contact-police' },
];

export const money: Line[] = [
  { name: 'Citizens Advice, Adviceline for England', number: '0800 144 8848', when: 'Benefits, debt and housing advice.', source: 'https://www.citizensadvice.org.uk/about-us/contact-us/contact-us/contact-us/' },
  { name: 'National Debtline', number: '0808 808 4000', when: 'Free debt advice.', source: 'https://nationaldebtline.org/contact-us/' },
];

/** Council team for problems with a supported exempt accommodation provider. */
export const seaTeam = {
  email: 'SupportedExemptAccommodation@birmingham.gov.uk',
  source: 'https://www.birmingham.gov.uk/info/20006/housing/2333/supported_exempt_accommodation/5',
};
