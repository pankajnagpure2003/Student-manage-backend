import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/endpoints';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async (selectedDate) => {
    setLoading(true);
    setError('');
    try {
      const res = await dashboardApi.getStats(selectedDate);
      setStats(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats(date);
  }, [date]);

  const cards = stats
    ? [
        { label: 'Total Students', value: stats.totalStudents, tone: 'blue' },
        { label: 'Total Teachers', value: stats.totalTeachers, tone: 'purple' },
        { label: 'Total Courses', value: stats.totalCourses, tone: 'teal' },
        { label: 'Present Students', value: stats.presentStudents, tone: 'green' },
        { label: 'Absent Students', value: stats.absentStudents, tone: 'red' },
        { label: 'Late Students', value: stats.lateStudents, tone: 'amber' },
      ]
    : [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="subtitle">Overview of students, faculty, courses, and daily attendance</p>
        </div>
        <div className="header-actions">
          <input
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-state">Loading dashboard stats...</div>
      ) : (
        <div className="stats-grid">
          {cards.map((card) => (
            <div key={card.label} className={`stat-card stat-${card.tone}`}>
              <span className="stat-label">{card.label}</span>
              <strong className="stat-value">{card.value}</strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
