// One 24x24 picture per category, drawn with fill="currentColor".
export const glyphs = {
  arrival: '<path d="M1 6h13v11H1zM15 9h4l4 4v4h-8z"/><circle cx="6" cy="18.5" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/>',
  heroes: '<circle cx="12" cy="5.5" r="3.5"/><path d="M8.5 10h7L21 22l-5-2-1 2H9l-1-2-5 2z"/>',
  bodies: '<path fill-rule="evenodd" d="M12 3c1 2 9 4 9 12 0 5-3 6-9 6s-9-1-9-6C3 7 11 5 12 3ZM9 12a1.5 2 0 1 0 0 4 1.5 2 0 0 0 0-4Zm6 0a1.5 2 0 1 0 0 4 1.5 2 0 0 0 0-4Z"/>',
  powers: '<path d="M13.5 1 4 14h6.5L9 23l11-14h-7z"/>',
  system: '<path fill-rule="evenodd" d="M2 3h20v18H2zm2 5v11h16V8zm2 2h6v2H6zm0 4h10v2H6z"/>',
  companions: '<ellipse cx="5" cy="11" rx="2.4" ry="3"/><ellipse cx="19" cy="11" rx="2.4" ry="3"/><ellipse cx="9" cy="6" rx="2.4" ry="3.2"/><ellipse cx="15" cy="6" rx="2.4" ry="3.2"/><path d="M12 11c4 0 7 5 6 8s-4 1.500-6 1.500S7 22 6 19s2-8 6-8Z"/>',
  villains: '<path fill-rule="evenodd" d="M3 1c0 5 2 6 4 7 3-2 7-2 10 0 2-1 4-2 4-7 3 6 1 10-2 12 0 5-3 10-7 10s-7-5-7-10C2 11 0 7 3 1Zm4 11 1 3 3 .5zm10 0-4 3.500 3-.5z"/>',
  locals: '<path d="M12 2 1 12h3v10h6v-6h4v6h6V12h3z"/>',
  creatures: '<path d="M2 3c6 0 9 3 10 7 2-3 5-4 10-4-3 2-3 4-3 6l3 2-5 2c-1 4-4 6-9 6 2-1 3-3 2-5-4 0-6-2-6-5l3-1C6 8 5 5 2 3Z"/>',
  looks: '<path fill-rule="evenodd" d="M12 5c6 0 10 7 10 7s-4 7-10 7S2 12 2 12s4-7 10-7Zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><circle cx="13.500" cy="10.500" r="1.500"/>',
  places: '<path d="M2 22V7h3v2h2V7h2v5h1V4l2-3 2 3v8h1V7h2v2h2V7h3v15h-7v-4a3 3 0 0 0-6 0v4z"/>',
  beats: '<path d="M11 5C8 3 5 3 1 4v15c4-1 7-1 10 1zM13 5c3-2 6-2 10-1v15c-4-1-7-1-10 1z"/>',
  events: '<path d="M11 1h2v3h-2zM7 4h10v2H7zM7 7h10c5 4 5 8 0 12H7C2 15 2 11 7 7ZM7 20h10v2H7zM11 22h2v2h-2z"/>',
  villainess: '<path d="M12 21 1 9c1-1 2-2 3.500-2.800L11 17 6.500 5C8 4.300 9.500 4 11 4v12h2V4c1.500 0 3 .3 4.500 1L13 17l6.500-10.800C21 7 22 8 23 9z"/>',
  making: '<path d="M4 9h16v3h3v3h-3c0 5-3 7-8 7s-8-2-8-7H1v-3h3zM8 2c2 2-1 3 1 5H7c-2-2 1-3 1-5ZM13 2c2 2-1 3 1 5h-2c-2-2 1-3 1-5Z"/>',
  items: '<path d="M22 1v5L11 17l2 2-2 2-3-3-4 4-2-2 4-4-3-3 2-2 2 2L17 1z"/>',
  world: '<path fill-rule="evenodd" d="M12 1a11 11 0 1 1 0 22 11 11 0 0 1 0-22ZM5 8c2 0 3 2 5 2s1 3 3 4-1 4-1 6c-4 0-8-4-8-8 0-2 0-3 1-4Zm9-4c3 1 5 3 6 6-2 1-4 0-5-2s-2-2-1-4Z"/>',
  meta: '<path fill-rule="evenodd" d="M2 3h20v14H12l-6 5v-5H2zm4 4v2h12V7zm0 4v2h8v-2z"/>',
  endings: '<path fill-rule="evenodd" d="M4 22V8c0-9 16-9 16 0v14zm10-9.500a1.500 1.500 0 1 0 3 0 1.500 1.500 0 0 0-3 0Z"/>',
};

// Hue for each category page, in OKLCH degrees.
export const hues = {
  arrival: 28, heroes: 255, bodies: 225, powers: 60, system: 205, companions: 0, villains: 320, locals: 45, creatures: 145, looks: 345,
  places: 240, beats: 15, events: 50, villainess: 355, making: 125, items: 215, world: 185, meta: 285, endings: 265,
};
