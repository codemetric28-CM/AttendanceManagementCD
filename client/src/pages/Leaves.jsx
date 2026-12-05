import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, showToast } from '../utils/api';

export default function Leaves() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [leaves, setLeaves] = useState([]);
  const [adminLeaves, setAdminLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    leave_type: 'Casual',
    start_date: '',
    end_date: '',
    reason: ''
  });

  const loadLeaveHistory = async () => {
    try {
      const res = await apiFetch('/api/employee/leave/history');
      setLeaves(res.leaves || []);
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const loadAdminLeaves = async () => {
    try {
      const data = await apiFetch(`/api/admin/leaves?status=${encodeURIComponent(statusFilter)}`);
      setAdminLeaves(data.leaves || []);
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  useEffect(() => {
    if (isAdmin) loadAdminLeaves();
    else loadLeaveHistory();
  }, [isAdmin, statusFilter]);

  const submitLeave = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/employee/leave/apply', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      showToast(res.message, 'success');
      setModalOpen(false);
      setForm({ leave_type: 'Casual', start_date: '', end_date: '', reason: '' });
      if (isAdmin) loadAdminLeaves();
      else loadLeaveHistory();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const processLeaveAction = async (leaveId, action) => {
    const remarks = prompt(`Enter admin remarks for ${action.toLowerCase()} leave (optional):`) || '';
    try {
      const res = await apiFetch(`/api/admin/leave/${leaveId}/action`, {
        method: 'POST',
        body: JSON.stringify({ action, remarks })
      });
      showToast(res.message, 'success');
      loadAdminLeaves();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const badgeClass = (status) => {
    if (status === 'Approved') return 'badge-present';
    if (status === 'Rejected') return 'badge-absent';
    return 'badge-halfday';
  };

  const activeCount = isAdmin ? adminLeaves.length : leaves.length;

  return (
    <>
      <style>{`
        /* Scoped responsive styles for Leaves section only */
        .lv-filter-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .lv-filter-controls {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.65rem;
        }
        .lv-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .lv-count-pill {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-muted);
          background: var(--bg-body);
          border: 1px solid var(--border-color);
          padding: 0.25rem 0.65rem;
          border-radius: 999px;
        }

        /* Laptop & Desktop table: zero horizontal scroll */
        .lv-table-wrap {
          width: 100%;
          overflow-x: hidden;
        }
        .lv-table {
          width: 100%;
          table-layout: fixed;
        }
        .lv-table th,
        .lv-table td {
          white-space: normal;
          word-break: break-word;
          overflow-wrap: anywhere;
          vertical-align: top;
          padding: 0.8rem 0.7rem;
          font-size: 0.85rem;
        }
        .lv-table th {
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .lv-id-tag {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--primary);
          background: var(--primary-light);
          padding: 0.1rem 0.45rem;
          border-radius: 6px;
          margin-right: 0.35rem;
        }
        .lv-sub-line {
          font-size: 0.76rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .lv-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
        }

        .lv-mobile-list {
          display: none;
        }
        .lv-mobile-card {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 1rem;
          background: var(--bg-surface);
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
        }
        .lv-mobile-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.65rem;
        }
        .lv-mobile-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.6rem 0.85rem;
          padding-top: 0.65rem;
          border-top: 1px solid var(--border-color);
          font-size: 0.82rem;
        }
        .lv-mobile-full {
          grid-column: 1 / -1;
        }
        .lv-mobile-label {
          font-size: 0.72rem;
          color: var(--text-muted);
          font-weight: 600;
          margin-bottom: 0.15rem;
        }
        .lv-mobile-val {
          color: var(--text-main);
          font-weight: 500;
          word-break: break-word;
        }
        .lv-mobile-actions {
          display: flex;
          gap: 0.5rem;
          padding-top: 0.65rem;
          border-top: 1px solid var(--border-color);
        }
        .lv-mobile-actions .btn {
          flex: 1;
        }

        .lv-modal-card {
          width: 94%;
          max-width: 560px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
        }
        .lv-modal-form {
          display: flex;
          flex-direction: column;
          min-height: 0;
          overflow: hidden;
          flex: 1;
        }
        .lv-modal-body {
          overflow-y: auto;
          flex: 1;
        }
        .lv-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .lv-field-label {
          font-size: 0.85rem;
          font-weight: 600;
          display: block;
          margin-bottom: 0.3rem;
        }

        @media (max-width: 1024px) {
          .lv-table-wrap {
            display: none;
          }
          .lv-mobile-list {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1rem;
          }
        }
        @media (max-width: 640px) {
          .lv-filter-bar,
          .lv-filter-controls,
          .lv-filter-bar .btn,
          .lv-filter-bar .form-control {
            width: 100%;
          }
          .lv-mobile-list {
            grid-template-columns: 1fr;
          }
          .lv-form-grid {
            grid-template-columns: 1fr;
            gap: 0.85rem;
          }
          .lv-modal-card {
            width: 96%;
            max-height: 92vh;
          }
          .lv-modal-card .modal-header,
          .lv-modal-card .modal-body,
          .lv-modal-card .modal-footer {
            padding: 1rem;
          }
          .lv-modal-card .modal-footer .btn {
            flex: 1;
          }
        }
      `}</style>

      <div className="filter-bar lv-filter-bar">
        <div>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <i className="ri-add-line"></i> Apply for Leave
          </button>
        </div>
        {isAdmin && (
          <div className="lv-filter-controls">
            <select
              className="form-control"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Leave Statuses</option>
              <option value="Pending">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <button
              className="btn btn-outline btn-sm"
              onClick={loadAdminLeaves}
              title="Refresh leave applications"
            >
              <i className="ri-refresh-line"></i> Refresh
            </button>
          </div>
        )}
      </div>

      {/* ── EMPLOYEE VIEW ── */}
      {!isAdmin && (
        <div className="card">
          <div className="card-header lv-card-header">
            <h3 className="card-title">
              <i className="ri-file-text-line"></i> My Leave Applications
            </h3>
            <span className="lv-count-pill">
              {activeCount} {activeCount === 1 ? 'request' : 'requests'}
            </span>
          </div>

          <div className="table-responsive lv-table-wrap">
            <table className="custom-table lv-table">
              <thead>
                <tr>
                  <th style={{ width: '14%' }}>Leave Type</th>
                  <th style={{ width: '18%' }}>Dates</th>
                  <th style={{ width: '28%' }}>Reason</th>
                  <th style={{ width: '12%' }}>Status</th>
                  <th style={{ width: '16%' }}>Admin Remarks</th>
                  <th style={{ width: '12%' }}>Submitted On</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      No leave requests found.
                    </td>
                  </tr>
                ) : (
                  leaves.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.leave_type}</strong>
                      </td>
                      <td>
                        <div>{item.start_date}</div>
                        <div className="lv-sub-line">to {item.end_date}</div>
                      </td>
                      <td>{item.reason}</td>
                      <td>
                        <span className={`badge ${badgeClass(item.status)}`}>{item.status}</span>
                      </td>
                      <td>{item.admin_remarks || <span className="text-muted">None</span>}</td>
                      <td>{item.created_at ? item.created_at.split(' ')[0] : '--'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="lv-mobile-list">
            {leaves.length === 0 ? (
              <div className="text-center py-4 text-muted" style={{ gridColumn: '1 / -1' }}>
                No leave requests found.
              </div>
            ) : (
              leaves.map((item) => (
                <div key={item.id} className="lv-mobile-card">
                  <div className="lv-mobile-top">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.leave_type} Leave</div>
                      <div className="lv-sub-line">
                        Submitted: {item.created_at ? item.created_at.split(' ')[0] : '--'}
                      </div>
                    </div>
                    <span className={`badge ${badgeClass(item.status)}`}>{item.status}</span>
                  </div>
                  <div className="lv-mobile-grid">
                    <div>
                      <div className="lv-mobile-label">From</div>
                      <div className="lv-mobile-val">{item.start_date}</div>
                    </div>
                    <div>
                      <div className="lv-mobile-label">To</div>
                      <div className="lv-mobile-val">{item.end_date}</div>
                    </div>
                    <div className="lv-mobile-full">
                      <div className="lv-mobile-label">Reason</div>
                      <div className="lv-mobile-val">{item.reason}</div>
                    </div>
                    <div className="lv-mobile-full">
                      <div className="lv-mobile-label">Admin Remarks</div>
                      <div className="lv-mobile-val">{item.admin_remarks || 'None'}</div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── ADMIN VIEW ── */}
      {isAdmin && (
        <div className="card">
          <div className="card-header lv-card-header">
            <h3 className="card-title">
              <i className="ri-task-line"></i> Employee Leave Applications Center
            </h3>
            <span className="lv-count-pill">
              {activeCount} {activeCount === 1 ? 'application' : 'applications'}
            </span>
          </div>

          <div className="table-responsive lv-table-wrap">
            <table className="custom-table lv-table">
              <thead>
                <tr>
                  <th style={{ width: '21%' }}>Employee</th>
                  <th style={{ width: '12%' }}>Type</th>
                  <th style={{ width: '16%' }}>Date Range</th>
                  <th style={{ width: '25%' }}>Reason</th>
                  <th style={{ width: '11%' }}>Status</th>
                  <th style={{ width: '15%' }}>Action / Remarks</th>
                </tr>
              </thead>
              <tbody>
                {adminLeaves.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      No leave applications found.
                    </td>
                  </tr>
                ) : (
                  adminLeaves.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>
                          <span className="lv-id-tag">{l.employee_id}</span>
                          {l.user_name}
                        </div>
                        <div className="lv-sub-line">{l.department}</div>
                      </td>
                      <td>
                        <span className="badge badge-leave">{l.leave_type}</span>
                      </td>
                      <td>
                        <div>{l.start_date}</div>
                        <div className="lv-sub-line">to {l.end_date}</div>
                      </td>
                      <td>{l.reason}</td>
                      <td>
                        <span className={`badge ${badgeClass(l.status)}`}>{l.status}</span>
                      </td>
                      <td>
                        {l.status === 'Pending' ? (
                          <div className="lv-actions">
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => processLeaveAction(l.id, 'Approved')}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => processLeaveAction(l.id, 'Rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted">{l.admin_remarks || 'Processed'}</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="lv-mobile-list">
            {adminLeaves.length === 0 ? (
              <div className="text-center py-4 text-muted" style={{ gridColumn: '1 / -1' }}>
                No leave applications found.
              </div>
            ) : (
              adminLeaves.map((l) => (
                <div key={l.id} className="lv-mobile-card">
                  <div className="lv-mobile-top">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        <span className="lv-id-tag">{l.employee_id}</span>
                        {l.user_name}
                      </div>
                      <div className="lv-sub-line">{l.department}</div>
                    </div>
                    <span className={`badge ${badgeClass(l.status)}`}>{l.status}</span>
                  </div>
                  <div className="lv-mobile-grid">
                    <div>
                      <div className="lv-mobile-label">Leave Type</div>
                      <div className="lv-mobile-val">
                        <span className="badge badge-leave">{l.leave_type}</span>
                      </div>
                    </div>
                    <div>
                      <div className="lv-mobile-label">Dates</div>
                      <div className="lv-mobile-val">{l.start_date} → {l.end_date}</div>
                    </div>
                    <div className="lv-mobile-full">
                      <div className="lv-mobile-label">Reason</div>
                      <div className="lv-mobile-val">{l.reason}</div>
                    </div>
                    {l.status !== 'Pending' && (
                      <div className="lv-mobile-full">
                        <div className="lv-mobile-label">Admin Remarks</div>
                        <div className="lv-mobile-val">{l.admin_remarks || 'Processed'}</div>
                      </div>
                    )}
                  </div>
                  {l.status === 'Pending' && (
                    <div className="lv-mobile-actions">
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => processLeaveAction(l.id, 'Approved')}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => processLeaveAction(l.id, 'Rejected')}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── APPLY LEAVE MODAL ── */}
      <div className={`modal-backdrop${modalOpen ? ' active' : ''}`}>
        <div className="modal-card lv-modal-card">
          <div className="modal-header">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
              <i className="ri-flight-takeoff-line"></i> Apply for Leave
            </h3>
            <button className="close-btn" onClick={() => setModalOpen(false)}>
              &times;
            </button>
          </div>
          <form className="lv-modal-form" onSubmit={submitLeave}>
            <div className="modal-body lv-modal-body">
              <div style={{ marginBottom: '1rem' }}>
                <label className="lv-field-label">Leave Type</label>
                <select
                  className="form-control"
                  style={{ width: '100%' }}
                  value={form.leave_type}
                  onChange={(e) => setForm({ ...form, leave_type: e.target.value })}
                  required
                >
                  <option value="Casual">Casual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Annual">Annual Leave</option>
                  <option value="Half Day">Half Day</option>
                  <option value="Other">Other / Unpaid</option>
                </select>
              </div>
              <div className="lv-form-grid">
                <div>
                  <label className="lv-field-label">Start Date</label>
                  <input
                    type="date"
                    className="form-control"
                    style={{ width: '100%' }}
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="lv-field-label">End Date</label>
                  <input
                    type="date"
                    className="form-control"
                    style={{ width: '100%' }}
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="lv-field-label">Reason for Leave / Half Day</label>
                <textarea
                  className="form-control"
                  style={{ width: '100%', height: 90, resize: 'vertical' }}
                  placeholder="Please provide clear reason..."
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <i className="ri-send-plane-line"></i> Submit Application
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
