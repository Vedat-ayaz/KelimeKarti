let sequence = 0;

export const createId = (): string => {
  sequence = (sequence + 1) % 1_679_616;
  const random = Math.random().toString(36).slice(2, 8);
  return `${Date.now().toString(36)}-${sequence.toString(36)}-${random}`;
};
