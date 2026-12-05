import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch, showToast } from '../utils/api';

const DEPARTMENTS = ['Engineering', 'Marketing', 'Human Resources', 'Management', 'General'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const emptyAdd = {
  employee_id: '',
  name: '',
  email: '',
  password: '',
  role: 'employee',
  department: 'Engineering',
  designation: '',
  phone: '',
  emergency_Contact: '',
  blood_group: '',
  current_address: ''
};

export default function Employees() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [dept, setDept] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [addForm, setAddForm] = useState(emptyAdd);
  const [editForm, setEditForm] = useState({
    id: '',
    name: '',
    role: 'employee',
    department: 'Engineering',
    designation: '',
    phone: '',
    emergency_Contact: '',
    blood_group: '',
    current_address: '',
    password: ''
  });

  const loadEmployees = async () => {
    try {
      const data = await apiFetch(
        `/api/admin/employees?search=${encodeURIComponent(search)}&department=${encodeURIComponent(dept)}`
      );
      setEmployees(data.employees || []);
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadEmployees();
    const onFocus = () => loadEmployees();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [search, dept, user]);

  if (user && user.role !== 'admin') return <Navigate to="/dashboard" replace />;

  const submitAdd = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/api/admin/employees', {
        method: 'POST',
        body: JSON.stringify(addForm)
      });
      showToast(res.message, 'success');
      setAddOpen(false);
      setAddForm(emptyAdd);
      loadEmployees();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const openEdit = (emp) => {
    setEditForm({
      id: emp.id,
      name: emp.name,
      role: emp.role,
      department: emp.department,
      designation: emp.designation,
      phone: emp.phone || '',
      emergency_Contact: emp.emergency_Contact || '',
      blood_group: emp.blood_group || '',
      current_address: emp.current_address || '',
      password: ''
    });
    setEditOpen(true);
  };

  const submitEdit = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch(`/api/admin/employees/${editForm.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editForm.name,
          role: editForm.role,
          department: editForm.department,
          designation: editForm.designation,
          phone: editForm.phone,
          emergency_Contact: editForm.emergency_Contact,
          blood_group: editForm.blood_group,
          current_address: editForm.current_address,
          password: editForm.password
        })
      });
      showToast(res.message, 'success');
      setEditOpen(false);
      loadEmployees();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  const deleteEmployee = async (id, name) => {
    if (!confirm(`Are you sure you want to remove employee "${name}"? This action cannot be undone.`)) return;
    try {
      const res = await apiFetch(`/api/admin/employees/${id}`, { method: 'DELETE' });
      showToast(res.message, 'success');
      loadEmployees();
    } catch (err) {
      showToast(err.message, 'danger');
    }
  };

  return (
    <>
      <style>{`
        /* Scoped responsive styles for Employee section only */
        .emp-filter-bar {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .emp-filter-inputs {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
          flex: 1 1 320px;
          min-width: 0;
        }
        .emp-search-input {
          flex: 1 1 220px;
          min-width: 0;
        }
        .emp-dept-select {
          flex: 0 1 200px;
          min-width: 150px;
        }
        .emp-add-action {
          flex: 0 0 auto;
        }
        .emp-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.5rem;
        }
        .emp-count-pill {
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-muted);
          background: var(--bg-body);
          border: 1px solid var(--border-color);
          padding: 0.25rem 0.65rem;
          border-radius: 999px;
        }

        /* Laptop & Desktop table: zero horizontal scroll */
        .emp-table-wrap {
          width: 100%;
          overflow-x: hidden;
        }
        .emp-table {
          width: 100%;
          table-layout: fixed;
        }
        .emp-table th,
        .emp-table td {
          white-space: normal;
          word-break: break-word;
          overflow-wrap: anywhere;
          vertical-align: top;
          padding: 0.8rem 0.65rem;
          font-size: 0.84rem;
        }
        .emp-table th {
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .emp-staff-cell {
          display: flex;
          align-items: flex-start;
          gap: 0.6rem;
          min-width: 0;
        }
        .emp-staff-meta {
          min-width: 0;
          flex: 1;
        }
        .emp-id-tag {
          display: inline-block;
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--primary);
          background: var(--primary-light);
          padding: 0.1rem 0.45rem;
          border-radius: 6px;
          margin-right: 0.35rem;
        }
        .emp-sub-line {
          font-size: 0.76rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
        .emp-contact-row {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-size: 0.8rem;
          line-height: 1.4;
        }
        .emp-contact-row + .emp-contact-row {
          margin-top: 0.25rem;
        }
        .emp-actions-cell {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem;
        }

        .emp-mobile-list {
          display: none;
        }
        .emp-mobile-card {
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 1rem;
          background: var(--bg-surface);
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .emp-mobile-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .emp-mobile-identity {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          min-width: 0;
        }
        .emp-mobile-identity-text {
          min-width: 0;
        }
        .emp-mobile-email {
          font-size: 0.78rem;
          color: var(--text-muted);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .emp-mobile-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.6rem 0.85rem;
          padding-top: 0.65rem;
          border-top: 1px solid var(--border-color);
          font-size: 0.82rem;
        }
        .emp-mobile-field-full {
          grid-column: 1 / -1;
        }
        .emp-mobile-label {
          font-size: 0.72rem;
          color: var(--text-muted);
          font-weight: 600;
          margin-bottom: 0.15rem;
        }
        .emp-mobile-val {
          color: var(--text-main);
          font-weight: 500;
          word-break: break-word;
        }
        .emp-mobile-actions {
          display: flex;
          gap: 0.5rem;
          padding-top: 0.65rem;
          border-top: 1px solid var(--border-color);
        }
        .emp-mobile-actions .btn {
          flex: 1;
        }
        .emp-modal-card {
          width: 94%;
          max-width: 600px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
        }
        .emp-modal-form {
          display: flex;
          flex-direction: column;
          min-height: 0;
          overflow: hidden;
          flex: 1;
        }
        .emp-modal-body {
          overflow-y: auto;
          flex: 1;
        }
        .emp-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .emp-field-label {
          font-size: 0.85rem;
          font-weight: 600;
          display: block;
          margin-bottom: 0.3rem;
        }

        @media (max-width: 1024px) {
          .emp-table-wrap {
            display: none;
          }
          .emp-mobile-list {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1rem;
          }
        }
        @media (max-width: 640px) {
          .emp-filter-inputs,
          .emp-search-input,
          .emp-dept-select,
          .emp-add-action,
          .emp-add-action .btn {
            width: 100%;
            flex: 1 1 100%;
          }
          .emp-mobile-list {
            grid-template-columns: 1fr;
          }
          .emp-form-grid {
            grid-template-columns: 1fr;
            gap: 0.85rem;
          }
          .emp-modal-card {
            width: 96%;
            max-height: 92vh;
          }
          .emp-modal-card .modal-header,
          .emp-modal-card .modal-body,
          .emp-modal-card .modal-footer {
            padding: 1rem;
          }
          .emp-modal-card .modal-footer .btn {
            flex: 1;
          }
        }
      `}</style>

      <div className="filter-bar emp-filter-bar">
        <div className="filter-inputs emp-filter-inputs">
          <input
            type="text"
            className="form-control emp-search-input"
            placeholder="Search by name, ID, or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-control emp-dept-select"
            value={dept}
            onChange={(e) => setDept(e.target.value)}
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
        <div className="emp-add-action" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-outline"
            onClick={loadEmployees}
            title="Refresh employee directory"
          >
            <i className="ri-refresh-line"></i> Refresh
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              setAddForm(emptyAdd);
              setAddOpen(true);
            }}
          >
            <i className="ri-user-add-line"></i> Add New Employee
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-header emp-card-header">
          <h3 className="card-title">
            <i className="ri-team-line"></i> Staff Directory & Accounts
          </h3>
          <span className="emp-count-pill">
            {employees.length} {employees.length === 1 ? 'member' : 'members'}
          </span>
        </div>

        {/* Laptop & Desktop Table View (zero horizontal scroll) */}
        <div className="table-responsive emp-table-wrap">
          <table className="custom-table emp-table">
            <thead>
              <tr>
                <th style={{ width: '25%' }}>Employee</th>
                <th style={{ width: '18%' }}>Department & Role</th>
                <th style={{ width: '20%' }}>Contact & Emergency</th>
                <th style={{ width: '9%' }}>Blood</th>
                <th style={{ width: '19%' }}>Current Address</th>
                <th style={{ width: '9%' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-muted">
                    No employees found.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div className="emp-staff-cell">
                        <div className="user-avatar" style={{ width: 34, height: 34, fontSize: '0.82rem', flexShrink: 0 }}>
                          {emp.name.charAt(0)}
                        </div>
                        <div className="emp-staff-meta">
                          <div style={{ fontWeight: 700, lineHeight: 1.3 }}>
                            <span className="emp-id-tag">{emp.employee_id}</span>
                            {emp.name}
                          </div>
                          <div className="emp-sub-line">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{emp.department}</div>
                      <div className="emp-sub-line">{emp.designation || '--'}</div>
                      <div style={{ marginTop: 4 }}>
                        <span className={`badge ${emp.role === 'admin' ? 'badge-leave' : 'badge-present'}`}>
                          {emp.role}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="emp-contact-row" title="Phone Number">
                        <i className="ri-phone-line" style={{ color: 'var(--primary)' }}></i>
                        <span>{emp.phone || '--'}</span>
                      </div>
                      <div className="emp-contact-row" title="Emergency Contact">
                        <i className="ri-first-aid-kit-line" style={{ color: 'var(--danger)' }}></i>
                        <span>{emp.emergency_Contact || '--'}</span>
                      </div>
                    </td>
                    <td>
                      {emp.blood_group ? (
                        <span className="badge badge-late">{emp.blood_group}</span>
                      ) : (
                        <span className="text-muted">--</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.8rem', lineHeight: 1.4 }}>
                      {emp.current_address || <span className="text-muted">--</span>}
                    </td>
                    <td>
                      <div className="emp-actions-cell">
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => openEdit(emp)}
                          title="Edit employee"
                        >
                          <i className="ri-edit-line"></i>
                        </button>
                        {emp.role !== 'admin' && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => deleteEmployee(emp.id, emp.name)}
                            title="Delete employee"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Tablet & Mobile Card View */}
        <div className="emp-mobile-list">
          {employees.length === 0 ? (
            <div className="text-center py-4 text-muted" style={{ gridColumn: '1 / -1' }}>
              No employees found.
            </div>
          ) : (
            employees.map((emp) => (
              <div key={emp.id} className="emp-mobile-card">
                <div className="emp-mobile-top">
                  <div className="emp-mobile-identity">
                    <div className="user-avatar" style={{ width: 38, height: 38, fontSize: '0.9rem', flexShrink: 0 }}>
                      {emp.name.charAt(0)}
                    </div>
                    <div className="emp-mobile-identity-text">
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{emp.name}</div>
                      <div className="emp-mobile-email">{emp.email}</div>
                    </div>
                  </div>
                  <span className={`badge ${emp.role === 'admin' ? 'badge-leave' : 'badge-present'}`}>
                    {emp.role}
                  </span>
                </div>

                <div className="emp-mobile-grid">
                  <div>
                    <div className="emp-mobile-label">Employee ID</div>
                    <div className="emp-mobile-val"><strong>{emp.employee_id}</strong></div>
                  </div>
                  <div>
                    <div className="emp-mobile-label">Department</div>
                    <div className="emp-mobile-val">{emp.department}</div>
                  </div>
                  <div>
                    <div className="emp-mobile-label">Designation</div>
                    <div className="emp-mobile-val">{emp.designation || '--'}</div>
                  </div>
                  <div>
                    <div className="emp-mobile-label">Phone</div>
                    <div className="emp-mobile-val">{emp.phone || '--'}</div>
                  </div>
                  <div>
                    <div className="emp-mobile-label">Emergency Contact</div>
                    <div className="emp-mobile-val">{emp.emergency_Contact || '--'}</div>
                  </div>
                  <div>
                    <div className="emp-mobile-label">Blood Group</div>
                    <div className="emp-mobile-val">
                      {emp.blood_group ? <span className="badge badge-late">{emp.blood_group}</span> : '--'}
                    </div>
                  </div>
                  <div className="emp-mobile-field-full">
                    <div className="emp-mobile-label">Current Address</div>
                    <div className="emp-mobile-val">{emp.current_address || '--'}</div>
                  </div>
                </div>

                <div className="emp-mobile-actions">
                  <button className="btn btn-sm btn-outline" onClick={() => openEdit(emp)}>
                    <i className="ri-edit-line"></i> Edit
                  </button>
                  {emp.role !== 'admin' && (
                    <button className="btn btn-sm btn-danger" onClick={() => deleteEmployee(emp.id, emp.name)}>
                      <i className="ri-delete-bin-line"></i> Delete
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Employee Modal */}
      <div className={`modal-backdrop${addOpen ? ' active' : ''}`}>
        <div className="modal-card emp-modal-card">
          <div className="modal-header">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
              <i className="ri-user-add-line"></i> Register New Staff Member
            </h3>
            <button className="close-btn" onClick={() => setAddOpen(false)}>
              &times;
            </button>
          </div>
          <form className="emp-modal-form" onSubmit={submitAdd}>
            <div className="modal-body emp-modal-body">
              <div className="emp-form-grid">
                <div>
                  <label className="emp-field-label">Employee ID</label>
                  <input
                    className="form-control"
                    style={{ width: '100%' }}
                    placeholder="EMP004"
                    value={addForm.employee_id}
                    onChange={(e) => setAddForm({ ...addForm, employee_id: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="emp-field-label">Full Name</label>
                  <input
                    className="form-control"
                    style={{ width: '100%' }}
                    placeholder="John Doe"
                    value={addForm.name}
                    onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="emp-form-grid">
                <div>
                  <label className="emp-field-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    style={{ width: '100%' }}
                    value={addForm.email}
                    onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="emp-field-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    style={{ width: '100%' }}
                    value={addForm.password}
                    onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="emp-form-grid">
                <div>
                  <label className="emp-field-label">Department</label>
                  <select
                    className="form-control"
                    style={{ width: '100%' }}
                    value={addForm.department}
                    onChange={(e) => setAddForm({ ...addForm, department: e.target.value })}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="emp-field-label">Designation</label>
                  <input
                    className="form-control"
                    style={{ width: '100%' }}
                    placeholder="Software Engineer"
                    value={addForm.designation}
                    onChange={(e) => setAddForm({ ...addForm, designation: e.target.value })}
                  />
                </div>
              </div>
              <div className="emp-form-grid">
                <div>
                  <label className="emp-field-label">System Role</label>
                  <select
                    className="form-control"
                    style={{ width: '100%' }}
                    value={addForm.role}
                    onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
                  >
                    <option value="employee">Employee</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="emp-field-label">Phone Number</label>
                  <input
                    className="form-control"
                    style={{ width: '100%' }}
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="emp-form-grid">
                <div>
                  <label className="emp-field-label">Emergency Contact</label>
                  <input
                    className="form-control"
                    style={{ width: '100%' }}
                    placeholder="9876543210"
                    value={addForm.emergency_Contact}
                    onChange={(e) => setAddForm({ ...addForm, emergency_Contact: e.target.value })}
                  />
                </div>
                <div>
                  <label className="emp-field-label">Blood Group</label>
                  <select
                    className="form-control"
                    style={{ width: '100%' }}
                    value={addForm.blood_group}
                    onChange={(e) => setAddForm({ ...addForm, blood_group: e.target.value })}
                  >
                    <option value="">Select Blood Group</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="emp-field-label">Current Address</label>
                <textarea
                  className="form-control"
                  style={{ width: '100%', minHeight: 70, resize: 'vertical' }}
                  placeholder="Enter full current residential address"
                  value={addForm.current_address}
                  onChange={(e) => setAddForm({ ...addForm, current_address: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setAddOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <i className="ri-check-line"></i> Create Account
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Edit Employee Modal */}
      <div className={`modal-backdrop${editOpen ? ' active' : ''}`}>
        <div className="modal-card emp-modal-card">
          <div className="modal-header">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>
              <i className="ri-edit-line"></i> Edit Staff Account
            </h3>
            <button className="close-btn" onClick={() => setEditOpen(false)}>
              &times;
            </button>
          </div>
          <form className="emp-modal-form" onSubmit={submitEdit}>
            <div className="modal-body emp-modal-body">
              <div style={{ marginBottom: '1rem' }}>
                <label className="emp-field-label">Full Name</label>
                <input
                  className="form-control"
                  style={{ width: '100%' }}
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="emp-form-grid">
                <div>
                  <label className="emp-field-label">Department</label>
                  <select
                    className="form-control"
                    style={{ width: '100%' }}
                    value={editForm.department}
                    onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="emp-field-label">Designation</label>
                  <input
                    className="form-control"
                    style={{ width: '100%' }}
                    value={editForm.designation}
                    onChange={(e) => setEditForm({ ...editForm, designation: e.target.value })}
                  />
                </div>
              </div>
              <div className="emp-form-grid">
                <div>
                  <label className="emp-field-label">Role</label>
                  <select
                    className="form-control"
                    style={{ width: '100%' }}
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                  >
                    <option value="employee">Employee</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="emp-field-label">Phone</label>
                  <input
                    className="form-control"
                    style={{ width: '100%' }}
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="emp-form-grid">
                <div>
                  <label className="emp-field-label">Emergency Contact</label>
                  <input
                    className="form-control"
                    style={{ width: '100%' }}
                    placeholder="9876543210"
                    value={editForm.emergency_Contact}
                    onChange={(e) => setEditForm({ ...editForm, emergency_Contact: e.target.value })}
                  />
                </div>
                <div>
                  <label className="emp-field-label">Blood Group</label>
                  <select
                    className="form-control"
                    style={{ width: '100%' }}
                    value={editForm.blood_group}
                    onChange={(e) => setEditForm({ ...editForm, blood_group: e.target.value })}
                  >
                    <option value="">Select Blood Group</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label className="emp-field-label">Current Address</label>
                <textarea
                  className="form-control"
                  style={{ width: '100%', minHeight: 70, resize: 'vertical' }}
                  placeholder="Enter full current residential address"
                  value={editForm.current_address}
                  onChange={(e) => setEditForm({ ...editForm, current_address: e.target.value })}
                />
              </div>
              <div>
                <label className="emp-field-label">Reset Password (Optional)</label>
                <input
                  type="password"
                  className="form-control"
                  style={{ width: '100%' }}
                  placeholder="Leave blank to keep unchanged"
                  value={editForm.password}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setEditOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <i className="ri-save-line"></i> Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
