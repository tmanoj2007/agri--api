function FixedLocationField({ label, value }) {
  return (
    <div className="fixed-location-field">
      <span className="searchable-select-label">{label}</span>
      <div className="fixed-location-value" aria-label={`${label}: ${value}`}>
        {value}
      </div>
    </div>
  )
}

export default FixedLocationField
