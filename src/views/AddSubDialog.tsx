// "Add subcontractor" (B-6): an empty form only. Saving is not part of the prototype.

export function AddSubDialog({ onClose }: { onClose: () => void }) {
  const fields = [
    ["Company name", "e.g. Becker Scaffolding"],
    ["Trade", "e.g. Scaffolding"],
    ["Contact person", "e.g. Lena Becker"],
    ["E-mail", "e.g. lena@becker-scaffolding.example"],
  ];
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Add subcontractor" onClick={(e) => e.stopPropagation()}>
        <h2>Add subcontractor</h2>
        {fields.map(([label, placeholder]) => (
          <label key={label} className="field">
            {label}
            <input placeholder={placeholder} />
          </label>
        ))}
        <p className="muted small">Prototype: adding subcontractors is not implemented yet.</p>
        <div className="btn-row end">
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled title="Not part of the prototype">
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
