import { useEffect, useState } from 'react';
import { STATUSES } from '../api/client.js';

const empty = { company: '', role: '', status: 'Applied', location: '', jobUrl: '', appliedDate: '', followUpDate: '', notes: '' };
const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default function ApplicationForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setForm(editing ? { ...empty, ...editing, appliedDate: toDateInput(editing.appliedDate), followUpDate: toDateInput(editing.followUpDate) } : empty);
    setErrors({});
    setFormError('');
  }, [editing]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Quick client-side checks for instant feedback; the server is still the source of truth.
  const validate = () => {
    const e = {};
    if (form.company.trim().length < 2) e.company = 'Company is required (min 2 characters)';
    if (form.role.trim().length < 2) e.role = 'Role is required (min 2 characters)';
    if (form.jobUrl && !/^https?:\/\/\S+\.\S+$/i.test(form.jobUrl)) e.jobUrl = 'Must start with http:// or https://';

    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const local = validate();
    setErrors(local);
    if (Object.keys(local).length) return;
    setSubmitting(true);
    setFormError('');
    try {
      const payload = { ...form };
      if (!payload.appliedDate) delete payload.appliedDate;
      if (!payload.followUpDate) delete payload.followUpDate;
      await onSave(payload, editing?._id);
      if (!editing) setForm(empty);
    } catch (e) {
      setErrors(e.details || {});
      setFormError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (k, label, props = {}) => (
    <label className={errors[k] ? 'invalid' : ''}>
      {label}
      <input value={form[k]} onChange={set(k)} {...props} />
      {errors[k] && <small>{errors[k]}</small>}
    </label>
  );

  return (
    <form className="card form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit application' : 'Add application'}</h2>
      {formError && !Object.keys(errors).length && <p className="error">{formError}</p>}
      <div className="grid">
        {field('company', 'Company *', { maxLength: 100 })}
        {field('role', 'Role *', { maxLength: 100 })}
        <label>
          Status
          <select value={form.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {field('appliedDate', 'Applied date', { type: 'date', max: new Date().toISOString().slice(0, 10) })}
        {field('location', 'Location', { maxLength: 100 })}
        {field('jobUrl', 'Job URL', { placeholder: 'https://…' })}
        {field('followUpDate', 'Follow-up date', { type: 'date' })}
      </div>
      <label className={errors.notes ? 'invalid' : ''}>
        Notes
        <textarea rows="3" maxLength={1000} value={form.notes} onChange={set('notes')} />
        {errors.notes && <small>{errors.notes}</small>}
      </label>
      <div className="actions">
        <button type="submit" disabled={submitting}>{submitting ? 'Saving…' : editing ? 'Update' : 'Add'}</button>
        {editing && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
