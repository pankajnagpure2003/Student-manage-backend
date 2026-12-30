import { useEffect, useState } from 'react';
import { courseApi, teacherApi } from '../api/endpoints';
import Modal from '../components/Modal';

const INITIAL_FORM = {
  title: '',
  code: '',
  description: '',
  credits: 3,
  department: 'Computer Science',
  teacher: '',
  status: 'active',
};

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseApi.getAll({ search, limit: 50 });
      setCourses(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, [search]);

  useEffect(() => {
    teacherApi.getAll({ limit: 100 }).then((res) => setTeachers(res.data)).catch(() => {});
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEdit = (course) => {
    setEditingId(course._id);
    setForm({
      title: course.title || '',
      code: course.code || '',
      description: course.description || '',
      credits: course.credits || 3,
      department: course.department || '',
      teacher: course.teacher?._id || '',
      status: course.status || 'active',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        credits: Number(form.credits),
        teacher: form.teacher || null,
      };
      if (editingId) {
        await courseApi.update(editingId, payload);
      } else {
        await courseApi.create(payload);
      }
      setModalOpen(false);
      loadCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await courseApi.remove(id);
      loadCourses();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Courses</h1>
          <p className="subtitle">Manage courses and assigned teachers</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          + Add Course
        </button>
      </div>

      <div className="toolbar">
        <input
          type="text"
          className="input"
          placeholder="Search title, code, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-card">
        {loading ? (
          <div className="empty-state">Loading courses...</div>
        ) : courses.length === 0 ? (
          <div className="empty-state">No courses found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Title</th>
                <th>Department</th>
                <th>Credits</th>
                <th>Teacher</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c._id}>
                  <td><strong>{c.code}</strong></td>
                  <td>
                    <div>{c.title}</div>
                    {c.description && <small className="muted">{c.description}</small>}
                  </td>
                  <td>{c.department}</td>
                  <td>{c.credits}</td>
                  <td>{c.teacher ? c.teacher.name : 'Unassigned'}</td>
                  <td><span className={`badge badge-${c.status}`}>{c.status}</span></td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-outline btn-xs" onClick={() => openEdit(c)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-xs" onClick={() => handleDelete(c._id)}>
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
        <Modal title={editingId ? 'Edit Course' : 'Add Course'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="form-grid two-col">
            <label className="field">
              <span>Course Title *</span>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label className="field">
              <span>Course Code *</span>
              <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            </label>
            <label className="field">
              <span>Department *</span>
              <input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </label>
            <label className="field">
              <span>Credits *</span>
              <input type="number" min={1} max={10} required value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} />
            </label>
            <label className="field">
              <span>Assigned Teacher</span>
              <select value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })}>
                <option value="">-- Select Teacher --</option>
                {teachers.map((t) => (
                  <option key={t._id} value={t._id}>{t.name} ({t.subject})</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
            <label className="field full-span">
              <span>Description</span>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>

            <div className="modal-actions full-span">
              <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Save Course'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
