// A claim whose stages the team has not filled in yet: nothing is done.
const STAGE_NAMES = ['Document Collection', 'Verification', 'Application Filed', 'Authority Review', 'Claim Approved', 'Shares Credited'];

export const defaultStages = () => STAGE_NAMES.map((name) => ({ name, status: 'pending', date: '', subProgress: 0 }));

const CARD_COLORS = ['#ea580c', '#2563eb', '#16a34a', '#94a3b8'];
export const cardColor = (i) => CARD_COLORS[i % CARD_COLORS.length];
