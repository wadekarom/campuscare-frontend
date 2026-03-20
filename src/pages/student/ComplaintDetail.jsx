import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getComplaintById } from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function ComplaintDetail() {
  const [complaint, setComplaint] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    getComplaintById(id)
      .then(res => setComplaint(res.data))
      .catch(console.error);
  }, [id]);

  if (!complaint) return <div style={{textAlign:'center',marginTop:'40vh'}}>Loading...</div>;

  return (
    <div style={s.page}>
      <button style={s.back} onClick={() => navigate('/student')}>← Back</button>

      <div style={s.card}>
        <div style={s.row}>
          <div>
            <code style={s.code}>{complaint.complaintNo}</code>
            <h2 style={s.title}>{complaint.title}</h2>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <div style={s.grid}>
          <div><p style={s.label}>Lab</p><p style={s.val}>{complaint.lab?.name}</p></div>
          <div><p style={s.label}>Issue Type</p><p style={s.val}>{complaint.issueType}</p></div>
          <div><p style={s.label}>Urgency</p><p style={s.val}>{complaint.urgency}</p></div>
          <div><p style={s.label}>Submitted</p><p style={s.val}>{new Date(complaint.createdAt).toLocaleString()}</p></div>
          {complaint.assignedTo && <div><p style={s.label}>Assigned To</p><p style={s.val}>{complaint.assignedTo.name}</p></div>}
          {complaint.resolvedAt  && <div><p style={s.label}>Resolved At</p><p style={s.val}>{new Date(complaint.resolvedAt).toLocaleString()}</p></div>}
        </div>

        <div style={{marginTop:'16px'}}>
          <p style={s.label}>Description</p>
          <p style={s.desc}>{complaint.description}</p>
        </div>

        {complaint.adminNote && (
          <div style={s.note}>
            <p style={s.label}>Admin Note</p>
            <p style={{margin:0}}>{complaint.adminNote}</p>
          </div>
        )}
      </div>

      {/* Status Timeline */}
      <div style={s.card}>
        <h3 style={{margin:'0 0 16px'}}>Status History</h3>
        {complaint.statusLogs?.length === 0 ? <p style={{color:'#888'}}>No updates yet.</p> : (
          complaint.statusLogs?.map((log, i) => (
            <div key={i} style={s.logItem}>
              <div style={s.dot} />
              <div>
                <p style={s.logText}>
                  <StatusBadge status={log.oldStatus} /> → <StatusBadge status={log.newStatus} />
                </p>
                <p style={s.logMeta}>by {log.changedBy?.name} · {new Date(log.changedAt).toLocaleString()}</p>
                {log.note && <p style={s.logNote}>"{log.note}"</p>}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const s = {
  page:    { maxWidth:'800px', margin:'0 auto', padding:'24px 16px', fontFamily:'sans-serif' },
  back:    { background:'none', border:'none', color:'#4f46e5', cursor:'pointer', fontSize:'14px', marginBottom:'16px', padding:0 },
  card:    { background:'#fff', borderRadius:'10px', padding:'24px', boxShadow:'0 1px 4px rgba(0,0,0,0.08)', marginBottom:'16px' },
  row:     { display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' },
  code:    { fontSize:'12px', color:'#888', background:'#f4f4f4', padding:'2px 8px', borderRadius:'4px' },
  title:   { margin:'8px 0 0', fontSize:'20px', fontWeight:'700' },
  grid:    { display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px', marginTop:'16px' },
  label:   { margin:'0 0 4px', fontSize:'11px', color:'#888', textTransform:'uppercase', letterSpacing:'0.5px' },
  val:     { margin:0, fontSize:'14px', fontWeight:'500', textTransform:'capitalize' },
  desc:    { background:'#f8fafc', padding:'12px', borderRadius:'8px', fontSize:'14px', color:'#444', lineHeight:'1.6' },
  note:    { background:'#fffbeb', padding:'12px', borderRadius:'8px', marginTop:'12px', fontSize:'14px' },
  logItem: { display:'flex', gap:'12px', marginBottom:'16px', alignItems:'flex-start' },
  dot:     { width:'10px', height:'10px', borderRadius:'50%', background:'#4f46e5', marginTop:'4px', flexShrink:0 },
  logText: { margin:'0 0 4px', display:'flex', gap:'8px', alignItems:'center', flexWrap:'wrap' },
  logMeta: { margin:'0 0 4px', fontSize:'12px', color:'#888' },
  logNote: { margin:0, fontSize:'13px', color:'#555', fontStyle:'italic' },
};
