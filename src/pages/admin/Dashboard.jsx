import { useEffect, useState } from 'react';
import { getAllComplaints } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logoutUser } = useAuth();

  const fetchComplaints = async () => {
    try {
      const res = await getAllComplaints();

      console.log("ADMIN DATA:", res.data);

      setComplaints(
        res.data?.data?.complaints ||
        res.data?.data ||
        res.data?.complaints ||
        res.data ||
        []
      );

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Admin Dashboard</h2>
      <p>Welcome, {user?.name}</p>

      <button onClick={logoutUser}>Logout</button>

      <hr />

      {loading ? (
        <p>Loading...</p>
      ) : complaints.length === 0 ? (
        <p>No complaints found</p>
      ) : (
        <table border="1" cellPadding="10" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th>No</th>
              <th>Title</th>
              <th>Student</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {complaints.map((c, i) => (
              <tr key={c.id || i}>
                <td>{c.complaintNo}</td>
                <td>{c.title}</td>
                <td>{c.student?.name}</td>
                <td>
                  <StatusBadge status={c.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
