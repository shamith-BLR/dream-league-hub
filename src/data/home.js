// All homepage copy and sample data lives here so it is easy to edit or replace with a CMS/API later.

export const NAV = [
  { label: 'Players', href: '/players', title: 'Player Database' },
  { label: 'Compare', href: '/compare', title: 'Player Comparison' },
  { label: 'Tactics', href: '/tactics', title: 'Tactics Lab' },
  { label: 'Career', href: '/career', title: 'Career Guide' },
  { label: 'Academy', href: '/academy', title: 'Gameplay Academy' },
  { label: 'Community', href: '/community', title: 'Community Hub' },
];

// Players are index-matched across formations so each dot glides to its new role.
export const FORMATIONS = {
  '4-3-3': {
    note: 'Wide forwards stretch the pitch while three midfielders cover the centre. Strong for pressing and quick wing play.',
    players: [[200, 468, 'GK'], [62, 385, 'LB'], [145, 398, 'CB'], [255, 398, 'CB'], [338, 385, 'RB'], [105, 292, 'CM'], [200, 318, 'DM'], [295, 292, 'CM'], [72, 150, 'LW'], [200, 112, 'ST'], [328, 150, 'RW']],
  },
  '4-4-2': {
    note: 'Two flat banks of four behind a strike pair. Simple to defend and direct in attack.',
    players: [[200, 468, 'GK'], [62, 385, 'LB'], [145, 398, 'CB'], [255, 398, 'CB'], [338, 385, 'RB'], [60, 290, 'LM'], [150, 305, 'CM'], [250, 305, 'CM'], [340, 290, 'RM'], [150, 140, 'ST'], [250, 140, 'ST']],
  },
  '3-5-2': {
    note: 'Wing-backs supply the width, which frees an extra body in midfield. Leaves space behind the wing-backs.',
    players: [[200, 468, 'GK'], [95, 392, 'CB'], [200, 402, 'CB'], [305, 392, 'CB'], [45, 285, 'LWB'], [135, 310, 'CM'], [200, 248, 'AM'], [265, 310, 'CM'], [355, 285, 'RWB'], [150, 140, 'ST'], [250, 140, 'ST']],
  },
};

export const EXPLORE = [
  { id: 'players', title: 'Player Database', text: 'Ratings, positions and attributes in one searchable, filterable list.' },
  { id: 'compare', title: 'Player Comparison', text: 'Put players side by side and see where each one wins.' },
  { id: 'tactics', title: 'Tactics Lab', text: 'Try formations and set-piece routines before match day.' },
  { id: 'career', title: 'Career Guide', text: 'Plan transfers, squad building and long-term progress.' },
  { id: 'academy', title: 'Gameplay Academy', text: 'Passing, shooting and defending, explained step by step.' },
  { id: 'community', title: 'Community Hub', text: 'Share squads, ask questions and trade tips with other managers.' },
];

// Sample data only. These are not real player ratings.
export const COMPARISONS = {
  Attackers: {
    a: { name: 'Striker A', role: 'ST' },
    b: { name: 'Winger B', role: 'LW' },
    stats: [['Pace', 88, 94], ['Shooting', 91, 82], ['Passing', 70, 84], ['Dribbling', 84, 92], ['Defending', 38, 42], ['Physical', 82, 66]],
  },
  Midfielders: {
    a: { name: 'Playmaker C', role: 'CM' },
    b: { name: 'Anchor D', role: 'DM' },
    stats: [['Pace', 74, 66], ['Shooting', 78, 60], ['Passing', 90, 82], ['Dribbling', 85, 68], ['Defending', 70, 88], ['Physical', 72, 84]],
  },
};

// Sample headlines. Replace with real articles when the editorial section launches.
export const JOURNAL = {
  featured: { tag: 'Tactics', title: 'How to choose a formation that fits your squad', time: '6 min read' },
  list: [
    { tag: 'Gameplay', title: 'Passing in Dream League Soccer: when to tap and when to hold', time: '4 min read' },
    { tag: 'Career', title: 'Building a strong squad on a small budget', time: '5 min read' },
    { tag: 'Players', title: 'Reading attributes beyond the overall rating', time: '3 min read' },
  ],
};

export const INTERESTS = ['Tactics', 'Career', 'Gameplay', 'Players'];
