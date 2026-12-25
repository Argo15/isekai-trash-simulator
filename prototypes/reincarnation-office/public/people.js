// The queue: invented applicants, and the drawing of each one at the window.
// look: skin, hair colour, hair style, clothes, clothes colour, extra
export const PEOPLE = [
  ['Haruto Mizuno', 34, 'Payroll clerk', 'Overwork, month end', 'rest', 'I would like to do nothing. Is there a form for nothing?', ['#d9b79a', '#2e2b29', 'side', 'suit', '#4c5560', 'glasses']],
  ['Keiko Arai', 17, 'Student', 'Slipped on a wet step', 'school', 'I had exams on Monday. Do I still have exams on Monday?', ['#e2c3a6', '#3a2a24', 'bob', 'sailor', '#3f5063', '']],
  ['Tom Ashdown', 52, 'Bus driver', 'Heart, at the depot', 'outdoors', 'Anywhere without a timetable, please.', ['#d8ad92', '#8d8a82', 'bald', 'cardigan', '#6d5a48', 'tache']],
  ['Priya Nair', 29, 'Software tester', 'Three days without sleep', 'game', 'I found eleven bugs in your waiting room.', ['#a87a58', '#221e1d', 'long', 'hoodie', '#5b6a55', 'glasses']],
  ['Goro Takeda', 71, 'Fishmonger', 'Old age, quite peaceful', 'food', 'The tea out there is terrible. I only mention it.', ['#cfa684', '#b9b5aa', 'bald', 'apron', '#7a7f78', 'brows']],
  ['Sofia Marin', 25, 'Actor', 'Stage light', 'love', 'Was there applause? There was a noise like applause.', ['#dcb395', '#6b3b2a', 'long', 'cardigan', '#8a4f49', '']],
  ['Ren Okabe', 16, 'Student', 'Pushed a dog out of the road', 'animals', 'Is the dog all right? Can I have a dog?', ['#e0be9f', '#26231f', 'spiky', 'gakuran', '#33383d', '']],
  ['Margaret Pell', 63, 'Head librarian', 'A shelf', 'book', 'It was the encyclopaedias. All of them, in order.', ['#dfc0aa', '#a9a49a', 'bun', 'cardigan', '#56685f', 'glasses']],
  ['Daniel Osei', 41, 'Solicitor', 'Mid-argument', 'payback', 'I was winning. I want that written down.', ['#7a5340', '#1d1a19', 'side', 'suit', '#5a4d43', '']],
  ['Yuki Hoshino', 22, 'Shop assistant', 'Bicycle, leaves, hill', 'cheat', 'Everyone online says to ask for the broken skill.', ['#e4c8ae', '#75503a', 'bob', 'apron', '#4f6670', '']],
  ['Lars Bergqvist', 38, 'Estate agent', 'Fell through a feature floor', 'castle', 'I am looking for something with period character.', ['#e0bba0', '#b08a55', 'side', 'suit', '#58616a', 'tache']],
  ['Mina Kuroda', 19, 'Student', 'Lightning, a clear day', 'magic', 'I would like to be the lightning this time.', ['#dcb99b', '#2b2730', 'long', 'hoodie', '#6a5566', '']],
  ['Arthur Finch', 80, 'Retired surveyor', 'In his chair', 'family', 'I had a big house and nobody in it. The other way round, please.', ['#dcb9a2', '#c9c5ba', 'bald', 'cardigan', '#6f6b4f', 'glasses']],
  ['Chiyo Endo', 45, 'Office manager', 'Overwork, year end', 'staff', 'I trained nine managers. I would like to be sat down.', ['#d9b596', '#312a28', 'bun', 'suit', '#6b4a4a', '']],
  ['Omar Haddad', 27, 'Delivery rider', 'You know how', 'home', 'I still have two orders in the bag. Can I go back after?', ['#b98a66', '#231f1c', 'spiky', 'hoodie', '#7b6a3e', '']],
  ['Bea Lindqvist', 31, 'Vet', 'Kicked by a grateful horse', 'inhuman', 'I have seen how the cats live. Put me down for that.', ['#e3c1a8', '#a5673f', 'bun', 'apron', '#5d7169', '']],
  ['Shinji Morita', 44, 'Section chief', 'Karaoke accident', 'castle', 'Does the next world have a corner office?', ['#d4ab8b', '#2a2725', 'side', 'suit', '#46505a', 'brows']],
  ['Lucia Ferro', 58, 'Pastry chef', 'Oven door', 'food', 'I will need butter. If there is no butter, I am not going.', ['#d5a888', '#4a3a33', 'bun', 'apron', '#8b8878', '']],
  ['Kaito Ueda', 15, 'Student', 'A dare', 'cheat', 'So who do I beat first?', ['#dfbd9e', '#514038', 'spiky', 'gakuran', '#343a42', '']],
  ['Nora Whitcombe', 36, 'Night nurse', 'Overwork, a Tuesday', 'rest', 'If a bell rings in there, I am leaving.', ['#e0bfa8', '#7c4a35', 'bun', 'cardigan', '#5c7280', '']],
  ['Isamu Kato', 66, 'Shogi teacher', 'Thinking too long', 'payback', 'My brother still owes me a rematch.', ['#d0a685', '#a8a59c', 'side', 'cardigan', '#59503f', 'glasses']],
  ['Tess Moran', 24, 'Zookeeper', 'Penguins, somehow', 'animals', 'It was my own fault. They were lovely about it.', ['#e6c6ac', '#94512f', 'long', 'hoodie', '#5f6b4c', '']],
  ['Hugo Lemaire', 33, 'Film critic', 'Heart, at the good part', 'book', 'If the second act drags I will be writing to you.', ['#d9b093', '#39302b', 'side', 'cardigan', '#4a4650', 'tache']],
  ['Aiko Sano', 28, 'Wedding planner', 'Falling chandelier', 'love', 'Two hundred weddings. None of them mine.', ['#e2c1a4', '#43302a', 'bob', 'suit', '#7d5560', '']],
].map(([name, age, job, cause, wish, line, look]) => ({ name, age, job, cause, wish, line, look }));

const HAIR = {
  side: ['', 'M-39-8C-44-58-10-68 8-64 36-62 44-38 39-6 36-22 30-32 20-36 0-30-20-32-30-38-35-28-37-20-39-8Z'],
  bald: ['', 'M-41 4C-45-10-42-24-36-32-37-20-37-8-37 6ZM41 4C45-10 42-24 36-32 37-20 37-8 37 6Z'],
  bob: ['M-46 34C-56-40-34-70 0-70S56-40 46 34C30 42-30 42-46 34Z', 'M-39-4C-44-52-20-64 0-64S44-52 39-4C34-20 28-30 18-34 4-22-24-20-34-24-36-18-38-12-39-4Z'],
  long: ['M-46 92C-60-20-46-70 0-70S60-20 46 92C30 100-30 100-46 92Z', 'M-39 0C-46-50-22-64 0-64S46-50 39 0C34-18 20-34 4-42-6-26-26-18-36-16-38-10-38-6-39 0Z'],
  spiky: ['', 'M-41-4-54-26-42-30-50-54-28-50-26-74-6-58 10-78 18-56 40-64 36-42 54-38 42-22 44-2C38-14 34-24 28-30L16-20 8-32-6-20-14-32-28-20C-34-18-38-12-41-4Z'],
  bun: ['M-20-66C-24-92 24-92 20-66ZM-42-2C-48-60-20-68 0-68S48-60 42-2Z', 'M-39-6C-42-50-20-64 0-64S42-50 39-6C34-30 18-42 0-44-18-42-34-30-39-6Z'],
};

const CLOTHES = {
  suit: (c) => `<path d="M-22 60 0 96 22 60 30 70 8 150H-8L-30 70Z" fill="#ddd9cc"/><path d="M-5 84H5L9 150H-9Z" fill="#7c3a34"/><path d="M-24 62-60 96-4 170-2 112ZM24 62 60 96 4 170 2 112Z" fill="${c}" stroke="#0003" stroke-width="2"/>`,
  gakuran: () => '<path d="M-24 58H24V72H-24Z" fill="#23272b"/><path d="M0 72V190" stroke="#0005" stroke-width="2"/><g fill="#b59a4c"><circle cy="92" r="4"/><circle cy="120" r="4"/><circle cy="148" r="4"/></g>',
  sailor: () => '<path d="M-28 62-52 104 0 126 52 104 28 62 0 100Z" fill="#d9d5c8"/><path d="M-44 98 0 117 44 98" fill="none" stroke="#3f5063" stroke-width="3"/><path d="M-14 118 0 110 14 118 6 150 0 128-6 150Z" fill="#8e3b35"/>',
  cardigan: () => '<path d="M-24 60 0 112 24 60 16 56H-16Z" fill="#d6d0bf"/><path d="M0 112V190" stroke="#0004" stroke-width="3"/><g fill="#0005"><circle cx="8" cy="126" r="3.5"/><circle cx="8" cy="150" r="3.5"/></g>',
  hoodie: () => '<path d="M-38 70C-30 48 30 48 38 70 30 96-30 96-38 70Z" fill="#0003"/><path d="M-12 88V120M12 88V114" stroke="#ddd8c8" stroke-width="3" stroke-linecap="round"/>',
  apron: () => '<path d="M-30 60-24 104H24L30 60M-40 104H40V200H-40Z" fill="#ddd8c8" stroke="#ddd8c8" stroke-width="8" stroke-linejoin="round"/><path d="M-20 128H20V152H-20Z" fill="#0001"/>',
};

export function drawPerson([skin, hair, style, top, colour, extra], { halo = true } = {}) {
  const [back, front] = HAIR[style];
  return `
  <path d="${back}" fill="${hair}"/><path d="${back}" fill="#0003"/>
  <path d="M-16 28H16V72H-16Z" fill="${skin}"/><path d="M-16 36C-4 50 8 50 16 42V56C4 60-8 58-16 50Z" fill="#0002"/>
  <path d="M-104 210C-104 110-84 78-20 62 0 76 0 76 20 62 84 78 104 110 104 210Z" fill="${colour}"/>
  <path d="M104 210C104 110 84 78 34 66 58 100 62 150 58 210Z" fill="#0002"/>
  ${CLOTHES[top](colour)}
  <ellipse cx="-38" cy="0" rx="7" ry="11" fill="${skin}"/><ellipse cx="38" cy="0" rx="7" ry="11" fill="${skin}"/>
  <path d="M-37-22C-37-66 37-66 37-22 38 14 24 46 0 48-24 46-38 14-37-22Z" fill="${skin}"/>
  <path d="M37-22C38 14 24 46 0 48 18 30 26 0 22-52 32-46 37-36 37-22Z" fill="#0001"/>
  <g class="eyes"><ellipse cx="-14" cy="-2" rx="3.4" ry="4.6" fill="#26211f"/><ellipse cx="14" cy="-2" rx="3.4" ry="4.6" fill="#26211f"/></g>
  <path d="M-20 8C-16 11-11 11-8 8M20 8C16 11 11 11 8 8" fill="none" stroke="#0003" stroke-width="1.6"/>
  <path d="M-1 4-3 14H2" fill="none" stroke="#0004" stroke-width="2" stroke-linecap="round"/>
  <path d="M-7 27C-3 25 4 25 8 28" fill="none" stroke="#5a3029" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-21-13C-17-16-11-16-7-14M21-13C17-16 11-16 7-14" fill="none" stroke="${extra === 'brows' ? '#d8d4c8' : hair}" stroke-width="${extra === 'brows' ? 6 : 3}" stroke-linecap="round"/>
  <path d="${front}" fill="${hair}"/>
  ${extra === 'glasses' ? '<g fill="#fff3" stroke="#2b2826" stroke-width="2.4"><rect x="-26" y="-11" width="22" height="17" rx="5"/><rect x="4" y="-11" width="22" height="17" rx="5"/><path d="M-4-4H4"/></g>' : ''}
  ${extra === 'tache' ? `<path d="M0 17C-6 14-16 17-18 24-10 25-4 24 0 21 4 24 10 25 18 24 16 17 6 14 0 17Z" fill="${hair}"/>` : ''}
  ${halo ? '<ellipse cy="-92" rx="34" ry="8" fill="none" stroke="#8f7a35" stroke-width="7"/><ellipse cy="-93.500" rx="34" ry="8" fill="none" stroke="#e3cf83" stroke-width="4"/>' : ''}`;
}
