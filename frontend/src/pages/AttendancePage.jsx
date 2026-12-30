import { useEffect, useState } from 'react';
import { attendanceApi, courseApi, studentApi } from '../api/endpoints';
import Modal from '../components/Modal';

export default function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filters, setFilters] = useState({ date: '', status: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    student: '',
    course: '',
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    remarks: '',
  });

  const loadAttendance = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await attendanceApi.getAll({ ...filters, limit: 50 });
      setRecords(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendance();
  }, [filters]);

  useEffect(() => {
    Promise.all([studentApi.getAll({ limit: 100 }), courseApi.getAll({ limit: 100 })])
      .then(([stuRes, crsRes]) => {
        setStudents(stuRes.data);
        setCourses(crsRes.data);
      })
      .catch(() => {});
  }, []);

  const handleMark = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await attendanceApi.mark(form);
      setModalOpen(false);
      loadAttendance();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      await attendanceApi.update(id, { status });
      loadAttendance();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this attendance record?')) return;
    try {
      await attendanceApi.remove(id);
      loadAttendance();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Attendance</h1>
          <p className="subtitle">Mark and manage daily student attendance</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          + Mark Attendance
        </button>
      </div>

      <div className="toolbar">
        <input
          type="date"
          className="input"
          value={filters.date}
          onChange={(e) => setFilters({ ...filters, date: e.target.value })}
        />
        <select
          className="input"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Status</option>
          <option value="present">Present</option>
          <option value="absent">Absent</option>
          <option value="late">Late</option>
        </select>
        {(filters.date || filters.status) && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setFilters({ date: '', status: '' })}
          >
            Clear Filters
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-card">
        {loading ? (
          <div className="empty-state">Loading attendance...</div>
        ) : records.length === 0 ? (
          <div className="empty-state">No attendance records found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Student</th>
                <th>Course</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => (
                <tr key={rec._id}>
                  <td>{rec.date ? rec.date.split('T')[0] : '—'}</td>
                  <td>
                    <div><strong>{rec.student?.name || 'Unknown'}</strong></div>
                    <small className="muted">{rec.student?.rollNumber}</small>
                  </td>
                  <td>{rec.course ? `${rec.course.code} - ${rec.course.title}` : '—'}</td>
                  <td>
                    <select
                      className={`status-select badge-${rec.status}`}
                      value={rec.status}
                      onChange={(e) => handleStatusChange(rec._id, e.target.value)}
                    >
                      <option value="present">present</option>
                      <option value="absent">absent</option>
                      <option value="late">late</option>
                    </select>
                  </td>
                  <td>{rec.remarks || '—'}</td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-danger btn-xs" onClick={() => handleDelete(rec._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <Modal title="Mark Attendance" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleMark} className="form-grid">
            <label className="field">
              <span>Student *</span>
              <select required value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })}>
                <option value="">-- Select Student --</option>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>{s.rollNumber} - {s.name}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Course *</span>
              <select required value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })}>
                <option value="">-- Select Course --</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.code} - {c.title}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Date *</span>
              <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </label>
            <label className="field">
              <span>Status *</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
              </select>
            </label>
            <label className="field">
              <span>Remarks</span>
              <input value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} placeholder="Optional note" />
            </label>

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Attendance
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
