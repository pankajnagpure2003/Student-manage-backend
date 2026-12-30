import { useEffect, useState } from 'react';
import { courseApi, studentApi } from '../api/endpoints';
import Modal from '../components/Modal';

const INITIAL_FORM = {
  name: '',
  email: '',
  rollNumber: '',
  phone: '',
  gender: 'male',
  dateOfBirth: '',
  address: '',
  department: 'Computer Science',
  semester: 1,
  courses: [],
  status: 'active',
};

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: '',
    department: '',
    semester: '',
    status: '',
    page: 1,
    limit: 10,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await studentApi.getAll(filters);
      setStudents(res.data);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [filters]);

  useEffect(() => {
    courseApi.getAll({ limit: 100 }).then((res) => setCoursesList(res.data)).catch(() => {});
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingId(student._id);
    setForm({
      name: student.name || '',
      email: student.email || '',
      rollNumber: student.rollNumber || '',
      phone: student.phone || '',
      gender: student.gender || 'male',
      dateOfBirth: student.dateOfBirth ? student.dateOfBirth.split('T')[0] : '',
      address: student.address || '',
      department: student.department || '',
      semester: student.semester || 1,
      courses: (student.courses || []).map((c) => (typeof c === 'string' ? c : c._id)),
      status: student.status || 'active',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, semester: Number(form.semester) };
      if (!payload.dateOfBirth) delete payload.dateOfBirth;

      if (editingId) {
        await studentApi.update(editingId, payload);
      } else {
        await studentApi.create(payload);
      }
      setModalOpen(false);
      loadStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await studentApi.remove(id);
      loadStudents();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleCourse = (courseId) => {
    setForm((prev) => ({
      ...prev,
      courses: prev.courses.includes(courseId)
        ? prev.courses.filter((id) => id !== courseId)
        : [...prev.courses, courseId],
    }));
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Students</h1>
          <p className="subtitle">Total {pagination.total} students</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          + Add Student
        </button>
      </div>

      <div className="toolbar">
        <input
          type="text"
          className="input"
          placeholder="Search name, email, or roll no..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
        />
        <input
          type="text"
          className="input"
          placeholder="Department"
          value={filters.department}
          onChange={(e) => setFilters({ ...filters, department: e.target.value, page: 1 })}
        />
        <input
          type="number"
          className="input input-sm"
          placeholder="Sem"
          min={1}
          max={12}
          value={filters.semester}
          onChange={(e) => setFilters({ ...filters, semester: e.target.value, page: 1 })}
        />
        <select
          className="input"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="graduated">Graduated</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-card">
        {loading ? (
          <div className="empty-state">Loading students...</div>
        ) : students.length === 0 ? (
          <div className="empty-state">No students found.</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Courses</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s._id}>
                  <td><strong>{s.rollNumber}</strong></td>
                  <td>
                    <div>{s.name}</div>
                    <small className="muted">{s.email}</small>
                  </td>
                  <td>{s.department}</td>
                  <td>Sem {s.semester}</td>
                  <td>{(s.courses || []).map((c) => c.code || c.title).join(', ') || '—'}</td>
                  <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                  <td className="actions-cell">
                    <button type="button" className="btn btn-outline btn-xs" onClick={() => openEditModal(s)}>
                      Edit
                    </button>
                    <button type="button" className="btn btn-danger btn-xs" onClick={() => handleDelete(s._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="pagination">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={!pagination.hasPrevPage}
          onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
        >
          Previous
        </button>
        <span>
          Page {pagination.page} of {pagination.totalPages}
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={!pagination.hasNextPage}
          onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
        >
          Next
        </button>
      </div>

      {modalOpen && (
        <Modal title={editingId ? 'Edit Student' : 'Add Student'} onClose={() => setModalOpen(false)}>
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
              <span>Roll Number *</span>
              <input required value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: e.target.value })} />
            </label>
            <label className="field">
              <span>Phone *</span>
              <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="field">
              <span>Gender *</span>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label className="field">
              <span>Date of Birth</span>
              <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} />
            </label>
            <label className="field">
              <span>Department *</span>
              <input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </label>
            <label className="field">
              <span>Semester *</span>
              <input type="number" min={1} max={12} required value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })} />
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="graduated">Graduated</option>
              </select>
            </label>
            <label className="field">
              <span>Address</span>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </label>

            {coursesList.length > 0 && (
              <div className="field full-span">
                <span>Courses</span>
                <div className="checkbox-group">
                  {coursesList.map((course) => (
                    <label key={course._id} className="checkbox-chip">
                      <input
                        type="checkbox"
                        checked={form.courses.includes(course._id)}
                        onChange={() => toggleCourse(course._id)}
                      />
                      <span>{course.code} - {course.title}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="modal-actions full-span">
              <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update' : 'Save Student'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
