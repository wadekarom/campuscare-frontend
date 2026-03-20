import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLabs, submitComplaint } from '../../api/axios';

const ISSUE_TYPES = ['hardware', 'software', 'electrical', 'furniture', 'network', 'other'];

export default function SubmitComplaint() {
  const [labs,    setLabs]    = useState([]);
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [form,    setForm]    = useState({
    title: '', description: '', labId: '', issueType: '', urgency: 'medium'
  });
  const navigate = useNavigate();

  useEffect(() => {
    getLabs().then(res => setLabs(res.data.labs)).catch(console.error);
  }, []);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title || !form.description || !form.labId || !form.issueType) {
      setError('All fields are required.');
      return;
    }

    setLoading(true);
    try {
      await submitComplaint(form);
      navigate('/student');
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <button style={s.back} onClick={() => navigate('/student')}>← Back to Dashboard</button>

      <div style={s.card}>
        <h2 style={s.title}>Submit New Complaint</h2>
        <p style={s.sub}>Report a lab maintenance issue</p>

        <form onSubmit={handleSubmit}>

          {/* Title */}
          <div style={s.field}>
            <label style={s.label}>Title *</label>
            <input
              style={s.input}
              name="title"
              placeholder="e.g. Monitor not working at Seat 12"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          {/* Lab */}
          <div style={s.field}>
            <label style={s.label}>Lab *</label>
            <select style={s.input} name="labId" value={form.labId} onChange={handleChange} required>
              <option value="">-- Select Lab --</option>
              {labs.map(lab => (
                <option key={lab.id} value={lab.id}>{lab.name} — {lab.location}</option>
              ))}
            </select>
          </div>

          {/* Issue Type */}
          <div style={s.field}>
            <label style={s.label}>Issue Type *</label>
            <select style={s.input} name="issueType" value={form.issueType} onChange={handleChange} required>
              <option value="">-- Select Issue Type --</option>
              {ISSUE_TYPES.map(type => (
                <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Urgency */}
          <div style={s.field}>
            <label style={s.label}>Urgency *</label>
            <div style={s.urgencyRow}>
              {['low', 'medium', 'high'].map(u => (
                <button
                  key={u} type="button"
                  style={form.urgency === u ? s.urgencyActive : s.urgencyBtn}
                  onClick={() => setForm(prev => ({ ...prev, urgency: u }))}
                >
                  {u.charAt(0).toUpperCase() + u.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div style={s.field}>
            <label style={s.label}>Description *</label>
            <textarea
              style={s.textarea}
              name="description"
              placeholder="Describe the issue in detail..."
              value={form.description}
              onChange={handleChange}
              rows={4}
              required
            />
          </div>

          {error && <p style={s.error}>{error}</p>}

          <div style={s.actions}>
            <button type="button" style={s.btnOutline} onClick={() => navigate('/student')}>
              Cancel
            </button>
            <button type="submit" style={s.btnPrimary} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

const s = {
  page:        { maxWidth:'640px', margin:'0 auto', padding:'24px 16px', fontFamily:'sans-serif' },
  back:        { background:'none', border:'none', color:'#4f46e5', cursor:'pointer', fontSize:'14px', marginBottom:'16px', padding:0 },
  card:        { background:'#fff', borderRadius:'12px', padding:'28px', boxShadow:'0 1px 4px rgba(0,0,0,0.08)' },
  title:       { margin:'0 0 4px', fontSize:'20px', fontWeight:'700', color:'#1a1a2e' },
  sub:         { margin:'0 0 24px', color:'#888', fontSize:'13px' },
  field:       { marginBottom:'18px' },
  label:       { display:'block', fontSize:'13px', fontWeight:'600', color:'#444', marginBottom:'6px' },
  input:       { width:'100%', padding:'10px 12px', borderRadius:'8px', border:'1px solid #ddd', fontSize:'14px', boxSizing:'border-box', background:'#fff' },
  textarea:    { width:'100%', padding:'10px 12px', borderRadius:'8px', border:'1px solid #ddd', fontSize:'14px', boxSizing:'border-box', resize:'vertical' },
  urgencyRow:  { display:'flex', gap:'10px' },
  urgencyBtn:  { flex:1, padding:'8px', borderRadius:'8px', border:'1px solid #ddd', background:'#fff', cursor:'pointer', fontSize:'13px', fontWeight:'500' },
  urgencyActive:{ flex:1, padding:'8px', borderRadius:'8px', border:'2px solid #4f46e5', background:'#ede9fe', cursor:'pointer', fontSize:'13px', fontWeight:'700', color:'#4f46e5' },
  actions:     { display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'24px' },
  btnPrimary:  { background:'#4f46e5', color:'#fff', border:'none', borderRadius:'8px', padding:'10px 24px', cursor:'pointer', fontSize:'14px', fontWeight:'600' },
  btnOutline:  { background:'#fff', color:'#4f46e5', border:'1px solid #4f46e5', borderRadius:'8px', padding:'10px 24px', cursor:'pointer', fontSize:'14px' },
  error:       { color:'red', fontSize:'13px', marginBottom:'12px' },
};
