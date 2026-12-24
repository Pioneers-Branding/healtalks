/* HealTalks — single source for fees, packages and therapist details used by the
   therapist filter, the booking flow and the profile calendars.
   Change a fee or add a therapist here and those three places follow. */
window.HT = {
  /* Where the booking flow hands over for secure payment (Razorpay checkout lives on the booking platform). */
  checkoutUrl: 'https://booking.healtalks.com/client/onboard',
  whatsapp: '919619407870',
  email: 'info@healtalks.com',
  /* Set this to the CRM webhook URL to receive "Join as a therapist" applications. */
  crmEndpoint: '',

  discovery: { price: 199, minutes: 15 },
  coupon: { code: 'WELCOME20', percent: 20 },
  sessionMinutes: 50,
  packages: [
    { id: 'single', name: 'Single session', sessions: 1, off: 0, days: 0, note: 'One 50-minute session' },
    { id: 'p4', name: '4-Session Unpack', sessions: 4, off: 10, days: 45, note: '4 × 50-min sessions · valid 45 days' },
    { id: 'p8', name: '8-Session Rewire', sessions: 8, off: 20, days: 75, note: '8 × 50-min sessions · valid 75 days' },
    { id: 'p12', name: '12-Session Deep Transform', sessions: 12, off: 25, days: 105, note: '12 × 50-min sessions · valid 105 days' }
  ],

  /* Preferred-time choices shown in the calendars. The exact slot is confirmed at checkout. */
  slotTimes: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'],
  slotDays: 14,

  therapists: [
    {
      slug: 'saachi-arora', name: 'Dr. Saachi Arora', short: 'Dr. Saachi', initials: 'SA',
      role: 'RCI-Registered Clinical Psychologist · Founder & Clinical Lead',
      photo: 'assets/team/dr-saachi-arora.webp', fee: 2499, discovery: true
    },
    {
      slug: 'tanya-chadha', name: 'Tanya Chadha', short: 'Tanya', initials: 'TC',
      role: 'Counselling Psychologist',
      photo: 'assets/team/Tanya-chadha.webp', fee: 1499, discovery: true
    },
    {
      slug: 'pavitra-somaiya', name: 'Pavitra Somaiya', short: 'Pavitra', initials: 'PS',
      role: 'Psychologist · Expressive Art Therapist',
      photo: 'assets/team/pavitra-somaiya-new.webp', fee: 1999, discovery: false
    },
    {
      slug: 'gaurav-ramani', name: 'Gr. Gaurav Ramani', short: 'Gaurav', initials: 'GR',
      role: 'Counselling Psychologist · Facilitator',
      photo: 'assets/team/gr-gaurav-ramani.webp', fee: 1999, discovery: false
    }
  ]
};

window.HT.inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
window.HT.byslug = function (s) { return window.HT.therapists.filter(function (t) { return t.slug === s; })[0]; };
