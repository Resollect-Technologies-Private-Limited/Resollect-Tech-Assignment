import React from 'react';

const STATUSES = ['', 'Active', 'Closed', 'Default', 'Pending'];
const LABELS = ['All Statuses', 'Active', 'Closed', 'Default', 'Pending'];

function StatusFilter({ value, onChange }) {
  return (
    <div className="status-filter">
      <select
        value={value}
        onChange={(e) => onChange(e)}
        className="status-select"
      >
        {LABELS.map((label, index) => (
          <option key={index} value={STATUSES[index]}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default StatusFilter;
