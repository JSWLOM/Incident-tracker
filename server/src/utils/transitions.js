const ALLOWED_TRANSITIONS = {
  investigating: ['identified', 'monitoring', 'resolved'],
  identified: ['monitoring', 'resolved'],
  monitoring: ['identified', 'resolved'],
  resolved: [],
};

export const canTransition = (from, to) =>
  from !== 'resolved' && (from === to || ALLOWED_TRANSITIONS[from]?.includes(to) === true);
