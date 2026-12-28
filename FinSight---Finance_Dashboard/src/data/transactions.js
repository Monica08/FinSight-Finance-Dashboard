export const CATEGORY_COLORS = {
  'Food & Dining':    '#00e5a0',
  'Shopping':         '#4d8bff',
  'Transport':        '#fbbf24',
  'Entertainment':    '#a78bfa',
  'Healthcare':       '#22d3ee',
  'Bills & Utilities':'#fb923c',
  'Salary':           '#34d399',
  'Freelance':        '#60a5fa',
  'Investment':       '#f472b6',
  'Other':            '#6b7280',
}

export const CATEGORY_EMOJIS = {
  'Food & Dining':    '🍕',
  'Shopping':         '🛍️',
  'Transport':        '🚗',
  'Entertainment':    '🎬',
  'Healthcare':       '💊',
  'Bills & Utilities':'⚡',
  'Salary':           '💼',
  'Freelance':        '💻',
  'Investment':       '📈',
  'Other':            '📦',
}

export const ALL_CATEGORIES = Object.keys(CATEGORY_COLORS)

export const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
export const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

export const SEED_TRANSACTIONS = [
  { id:1,  merchant:'Salary',          emoji:'💼', amount:5200,  type:'income',  category:'Salary',           date:'2026-04-01', note:'April salary' },
  { id:2,  merchant:'Freelance Project',emoji:'💻',amount:850,   type:'income',  category:'Freelance',        date:'2026-04-02', note:'UI design project' },
  { id:3,  merchant:'Netflix',          emoji:'📺', amount:15.99, type:'expense', category:'Entertainment',    date:'2026-04-02', note:'Monthly plan' },
  { id:4,  merchant:'Grocery Store',    emoji:'🛒', amount:126.4, type:'expense', category:'Food & Dining',    date:'2026-04-03', note:'Weekly groceries' },
  { id:5,  merchant:'Uber',             emoji:'🚗', amount:18.50, type:'expense', category:'Transport',        date:'2026-04-04', note:'Airport ride' },
  { id:6,  merchant:'Spotify',          emoji:'🎵', amount:9.99,  type:'expense', category:'Entertainment',    date:'2026-04-05', note:'Monthly subscription' },
  { id:7,  merchant:'Coffee Shop',      emoji:'☕', amount:6.50,  type:'expense', category:'Food & Dining',    date:'2026-04-06', note:'Morning coffee' },
  { id:8,  merchant:'Electric Bill',    emoji:'⚡', amount:72.00, type:'expense', category:'Bills & Utilities',date:'2026-03-31', note:'March electricity' },
  { id:9,  merchant:'Pharmacy',         emoji:'💊', amount:34.20, type:'expense', category:'Healthcare',       date:'2026-03-30', note:'Prescription meds' },
  { id:10, merchant:'Amazon',           emoji:'📦', amount:89.99, type:'expense', category:'Shopping',         date:'2026-03-28', note:'Office supplies' },
  { id:11, merchant:'Dividend',         emoji:'📈', amount:220,   type:'income',  category:'Investment',       date:'2026-03-25', note:'ETF dividend' },
  { id:12, merchant:'Restaurant',       emoji:'🍔', amount:45.60, type:'expense', category:'Food & Dining',    date:'2026-03-22', note:'Team lunch' },
  { id:13, merchant:'Gym Membership',   emoji:'🏋️', amount:40.00, type:'expense', category:'Healthcare',       date:'2026-03-20', note:'Monthly gym' },
  { id:14, merchant:'Salary',           emoji:'💼', amount:5200,  type:'income',  category:'Salary',           date:'2026-03-01', note:'March salary' },
  { id:15, merchant:'Bus Pass',         emoji:'🚌', amount:60.00, type:'expense', category:'Transport',        date:'2026-03-15', note:'Monthly bus' },
  { id:16, merchant:'YouTube Premium',  emoji:'▶️', amount:13.99, type:'expense', category:'Entertainment',    date:'2026-03-10', note:'Annual/12' },
  { id:17, merchant:'Internet Bill',    emoji:'🌐', amount:55.00, type:'expense', category:'Bills & Utilities',date:'2026-03-05', note:'Monthly broadband' },
  { id:18, merchant:'Freelance Project',emoji:'💻', amount:600,   type:'income',  category:'Freelance',        date:'2026-02-28', note:'Logo design' },
  { id:19, merchant:'Salary',           emoji:'💼', amount:5200,  type:'income',  category:'Salary',           date:'2026-02-01', note:'February salary' },
  { id:20, merchant:'Groceries',        emoji:'🛒', amount:98.70, type:'expense', category:'Food & Dining',    date:'2026-02-15', note:'Bi-weekly shop' },
  { id:21, merchant:'Steam Games',      emoji:'🎮', amount:49.99, type:'expense', category:'Entertainment',    date:'2026-02-10', note:'Game bundle' },
  { id:22, merchant:'Dentist',          emoji:'🦷', amount:120,   type:'expense', category:'Healthcare',       date:'2026-02-08', note:'Check-up' },
  { id:23, merchant:'Salary',           emoji:'💼', amount:5200,  type:'income',  category:'Salary',           date:'2026-01-01', note:'January salary' },
  { id:24, merchant:'New Shoes',        emoji:'👟', amount:79.99, type:'expense', category:'Shopping',         date:'2026-01-18', note:'Running shoes' },
]
