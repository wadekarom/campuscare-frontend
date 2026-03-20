import { useEffect, useState } from 'react';
import { getAssigned, updateStatus } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';

const TRANSITIONS = {
  assigned:    'in_progress',
  in_progress: 'resolved'
};

export default function TechnicianDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [noteMap,    setNoteMap]    = useState({});
  const [msg,        setMsg]        = useState('');
  const { user, logoutUser } = useAuth();

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await getAssigned();
      setComplaints(res.data.complaints);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComplaints(); }, []);

  const handleUpdate = async (complaintId, currentStatus) => {
    const newStatus = TRANSITIONS[currentStatus];
    if (!newStatus) return;

    const note = noteMap[complaintId] || '';
    try {
      await updateStatus(complaintId, { status: newStatus, note });
      setMsg(`Complaint updated to "${newStatus.replace('_',' ')}"`);
      setNoteMap(prev => ({ ...prev, [complaintId]: '' }));
      fetchComplaints();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Update failed.');
    }
  };

  const stats = ['assigned','in_progress','resolved'].map(st => ({
    label: st,
    count: complaints.filter(c => c.status === st).length
  }));

  return (
    <div style={s.page}>

      {/* Header */}
      <div style={s.header}>
        <div>
          <h2 style={s.title}>CampusCare — Technician</h2>
          <p style={s.sub}>Welcome, {user?.name}</p>
        </div>
        <button style={s.btnOutline} onClick={logoutUser}>Logout</button>
      </div>

      {/* Stats */}
      <div style={s.stats}>
        {stats.map(st => (
          <div key={st.label} style={s.statCard}>
            <p style={s.statNum}>{st.count}</p>
            <p style={s.statLabel}>{st.label.replace('_',' ')}</p>
          </div>
        ))}
      </div>

      {/* Message */}
      {msg && (
        <div style={s.msg}>
          {msg}
          <button style={s.msgClose} onClick={() => setMsg('')}>✕</button>
        </div>
      )}

      {/* Table */}
      <div style={s.card}>
        <h3 style={{margin:'0 0 16px'}}>Assigned Complaints ({complaints.length})</h3>

        {loading ? (
          <p style={{color:'#888'}}>Loading...</p>
        ) : complaints.length === 0 ? (
          <p style={{color:'#888', textAlign:'center', padding:'40px'}}>
            No complaints assigned to you yet.
          </p>
        ) : (
          <div style={{overflowX:'auto'}}>
            <table style={s.table}>
              <thead>
                <tr style={s.thead}>
                  <th style={s.th}>Complaint No</th>
                  <th style={s.th}>Title</th>
                  <th style={s.th}>Lab</th>
                  <th style={s.th}>Urgency</th>
                  <th style={s.th}>Status</th>
                  <th style={s.th}>Assigned At</th>
                  <th style={s.th}>Admin Note</th>
                  <th style={s.th}>Update</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(c => (
                  <tr key={c.id} style={s.tr}>
                    <td style={s.td}><code style={s.code}>{c.complaintNo}</code></td>
                    <td style={s.td}>{c.title}</td>
                    <td style={s.td}>{c.lab?.name}</td>
                    <td style={s.td}>
                      <span style={urgencyStyle(c.urgency)}>{c.urgency}</span>
                    </td>
                    <td style={s.td}><StatusBadge status={c.status} /></td>
                    <td style={s.td}>
                      {c.assignedAt
                        ? new Date(c.assignedAt).toLocaleDateString()
                        : '—'}
                    </td>
                    <td style={s.td}>
                      <span style={{color:'#888', fontSize:'12px'}}>
                        {c.adminNote || '—'}
                      </span>
                    </td>
                    <td style={s.td}>
                      {TRANSITIONS[c.status] ? (
                        <div style={s.updateCell}>
                          <input
                            style={s.noteInput}
                            placeholder="Add note..."
                            value={noteMap[c.id] || ''}
                            onChange={e => setNoteMap(prev => ({
                              ...prev, [c.id]: e.target.value
                            }))}
                          />
                          <button
                            style={s.btnUpdate}
                            onClick={() => handleUpdate(c.id, c.status)}
                          >
                            → {TRANSITIONS[c.status].replace('_',' ')}
                          </button>
                        </div>
                      ) : (
                        <span style={{color:'#16A34A', fontSize:'12px', fontWeight:600}}>
                          ✓ {c.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const urgencyStyle = (u) => ({
  background: u==='high' ? '#FEE2E2' : u==='medium' ? '#FEF3C7' : '#DCFCE7',
  color:      u==='high' ? '#DC2626' : u==='medium' ? '#D97706' : '#16A34A',
  padding: '2px 8px', borderRadius:'999px', fontSize:'11px', fontWeight:600
});

const s = {
  page:      { maxWidth:'1200px', margin:'0 auto', padding:'24px 16px', fontFamily:'sans-serif' },
  header:    { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'24px' },
  title:     { margin:0, fontSize:'22px', fontWeight:'700', color:'#1a1a2e' },
  sub:       { margin:'4px 0 0', color:'#666', fontSize:'13px' },
  stats:     { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px', marginBottom:'24px' },
  statCard:  { background:'#fff', borderRadius:'10px', padding:'16px', textAlign:'center', boxShadow:'0 1px 4px rgba(0,0,0,0.08)' },
  statNum:   { fontSize:'28px', fontWeight:'700', color:'#4f46e5', margin:'0 0 4px' },
  statLabel: { fontSize:'12px', color:'#888', margin:0, textTransform:'capitalize' },
  card:      { background:'#fff', borderRadius:'10px', padding:'20px', boxShadow:'0 1px 4px rgba(0,0,0,0.08)' },
  table:     { width:'100%', borderCollapse:'collapse', minWidth:'900px' },
  thead:     { background:'#f8fafc' },
  th:        { padding:'10px 12px', textAlign:'left', fontSize:'12px', color:'#666', fontWeight:'600', borderBottom:'1px solid #eee', whiteSpace:'nowrap' },
  tr:        { borderBottom:'1px solid #f0f0f0' },
  td:        { padding:'10px 12px', fontSize:'13px', color:'#333', verticalAlign:'middle' },
  code:      { fontSize:'11px', background:'#f4f4f4', padding:'2px 6px', borderRadius:'4px' },
  updateCell:{ display:'flex', flexDirection:'column', gap:'6px' },
  noteInput: { padding:'4px 8px', borderRadius:'6px', border:'1px solid #ddd', fontSize:'12px', width:'120px' },
  btnUpdate: { background:'#4f46e5', color:'#fff', border:'none', borderRadius:'6px', padding:'5px 10px', cursor:'pointer', fontSize:'12px', fontWeight:'600', whiteSpace:'nowrap' },
  btnOutline:{ background:'#fff', color:'#4f46e5', border:'1px solid #4f46e5', borderRadius:'8px', padding:'8px 16px', cursor:'pointer', fontSize:'13px' },
  msg:       { background:'#dcfce7', color:'#16a34a', padding:'12px 16px', borderRadius:'8px', marginBottom:'16px', display:'flex', justifyContent:'space-between' },
  msgClose:  { background:'none', border:'none', cursor:'pointer', fontWeight:'700', color:'#16a34a' },
};