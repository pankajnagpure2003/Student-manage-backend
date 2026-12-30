import { useEffect, useState } from 'react';
import { teacherApi } from '../api/endpoints';
import Modal from '../components/Modal';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  department: 'Computer Science',
  qualification: '',
  experienceYears: 0,
  status: 'active',
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadTeachers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await teacherApi.getAll({ search, limit: 50 });
      setTeachers(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeachers();
  }, [search]);

  const openAdd = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (teacher) => {
    setEditingId(teacher._id);
    setForm({
      name: teacher.name || '',
      email: teacher.email || '',
      phone: teacher.phone || '',
      subject: teacher.subject || '',
      department: teacher.department || '',
      qualification: teacher.qualification || '',
      experienceYears: teacher.experienceYears || 0,
      status: teacher.status || 'active',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, experienceYears: Number(form.experienceYears) };
      if (editingId) {
        await teacherApi.update(editingId, payload);
      } else {
        await teacherApi.create(payload);
      }
      setModalOpen(false);
      loadTeachers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this teacher?')) return;
    try {
      await teacherApi.remove(id);
      loadTeachers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Teachers</h1>
          <p className="subtitle">Manage faculty members</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          + Add Teacher
        </button>
      </div>

      <div className="toolbar">
        <input
          type="text"
          className="input"
          placeholder="Search name, email, or subject..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-card">
        {loading ? (
          <div className="empty-state">Loading teachers...</div>
        ) : teachers.length === 0 ? (
          <div className="empty-state">No teachers found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Subject</th>
                <th>Department</th>
                <th>Experience</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t._id}>
                  <td>
                    <div><strong>{t.name}</strong></div>
                    <small className="muted">{t.email} • {t.phone}</small>
                  </td>
                  <td>{t.subject}</td>
                  <td>{t.department}</td>
                  <td>{t.experienceYears} yrs</td>
                  <td><span className={`badge badge-${t.status}`}>{t.status}</span></td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-outline btn-xs" onClick={() => openEdit(t)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-xs" onClick={() => handleDelete(t._id)}>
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
        <Modal title={editingId ? 'Edit Teacher' : 'Add Teacher'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="form-grid two-col">
            <label className="field">
              <span>Name *</span>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="field">
              <span>Email *</span>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="field">
              <span>Phone *</span>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="field">
              <span>Subject *</span>
              <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            </label>
            <label className="field">
              <span>Department *</span>
              <input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </label>
            <label className="field">
              <span>Qualification</span>
              <input value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} />
            </label>
            <label className="field">
              <span>Experience (Years)</span>
              <input type="number" min={0} value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>

            <div className="modal-actions full-span">
              <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Save Teacher'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
