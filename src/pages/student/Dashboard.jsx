import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyComplaints } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';

export default function StudentDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    getMyComplaints()
      .then(res => setComplaints(res.data.complaints))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={s.page}>

      {/* Header */}
      <div style={s.header}>
        <div>
          <h2 style={s.title}>CampusCare</h2>
          <p style={s.sub}>Welcome, {user?.name}</p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            style={s.btnPrimary}
            onClick={() => navigate('/student/submit')}
          >
            + New Complaint
          </button>

          <button
            style={s.btnOutline}
            onClick={logoutUser}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={s.stats}>
        {['open', 'assigned', 'in_progress', 'resolved'].map(st => (
          <div key={st} style={s.statCard}>
            <p style={s.statNum}>
              {complaints.filter(c => c.status === st).length}
            </p>
            <p style={s.statLabel}>{st.replace('_', ' ')}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={s.card}>
        <h3 style={{ margin: '0 0 16px' }}>My Complaints</h3>

        {loading ? (
          <p>Loading...</p>
        ) : complaints.length === 0 ? (
          <p>No complaints yet</p>
        ) : (
          <table style={s.table}>
            <thead>
              <tr style={s.thead}>
                <th style={s.th}>Complaint No</th>
                <th style={s.th}>Title</th>
                <th style={s.th}>Lab</th>
                <th style={s.th}>Urgency</th>
                <th style={s.th}>Status</th>
                <th style={s.th}>Date</th>
                <th style={s.th}>Action</th>
              </tr>
            </thead>

            <tbody>
              {complaints.map(c => (
                <tr key={c.id} style={s.tr}>
                  <td style={s.td}><code>{c.complaintNo}</code></td>
                  <td style={s.td}>{c.title}</td>
                  <td style={s.td}>{c.lab?.name}</td>
                  <td style={s.td}>{c.urgency}</td>
                  <td style={s.td}><StatusBadge status={c.status} /></td>
                  <td style={s.td}>
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td style={s.td}>
                    <button
                      style={s.btnSm}
                      onClick={() => navigate(`/student/complaint/${c.id}`)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
}

const s = {
  page: { maxWidth: '1100px', margin: '0 auto', padding: '24px 16px', fontFamily: 'sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
  title: { margin: 0, fontSize: '22px', fontWeight: '700' },
  sub: { margin: '4px 0 0', color: '#666' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '24px' },
  statCard: { background: '#fff', padding: '16px', borderRadius: '10px' },
  statNum: { fontSize: '24px', fontWeight: '700' },
  statLabel: { fontSize: '12px', color: '#888' },
  card: { background: '#fff', padding: '20px', borderRadius: '10px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f5f5f5' },
  th: { padding: '10px', fontSize: '12px' },
  td: { padding: '10px', fontSize: '13px' },
  tr: { borderBottom: '1px solid #eee' },
  btnPrimary: { background: '#4f46e5', color: '#fff', padding: '8px 16px', border: 'none', borderRadius: '8px' },
  btnOutline: { border: '1px solid #4f46e5', padding: '8px 16px', borderRadius: '8px' },
  btnSm: { background: '#eee', padding: '4px 10px', borderRadius: '6px' }
};
