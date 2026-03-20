const COLORS = {
  open:        { bg:'#FEE2E2', color:'#DC2626' },
  assigned:    { bg:'#FEF3C7', color:'#D97706' },
  in_progress: { bg:'#DBEAFE', color:'#2563EB' },
  resolved:    { bg:'#DCFCE7', color:'#16A34A' },
  closed:      { bg:'#F3F4F6', color:'#6B7280' },
  rejected:    { bg:'#EDE9FE', color:'#7C3AED' },
};

export default function StatusBadge({ status }) {
  const c = COLORS[status] || COLORS.open;

  return (
    <span style={{
      background: c.bg,
      color: c.color,
      padding: '2px 10px',
      borderRadius: '999px',
      fontSize: '12px',
      fontWeight: 600
    }}>
      {status.replace('_', ' ').toUpperCase()}
    </span>
  );
}
