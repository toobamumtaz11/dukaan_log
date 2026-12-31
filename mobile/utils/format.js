export const formatCurrency = (amount) =>
  `Rs. ${Number(amount || 0).toLocaleString('en-PK')}`;

export const formatOrderDate = (value) => {
  if (!value) return 'Date unavailable';

  const date = new Date(value.replace(' ', 'T'));
  if (Number.isNaN(date.getTime())) return value;

  return `${date.toLocaleDateString()} · ${date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
};
