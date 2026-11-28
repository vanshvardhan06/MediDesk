export default function Navbar({ role, onRoleChange, queueCount }) {
  return (
    <header className="bg-[#007C9E] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div>
          <p className="text-xl font-bold tracking-tight">MediDesk</p>
          <p className="text-xs text-cyan-100">Clinic care, made simple</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm">
            Queue <strong className="ml-1 text-[#FDB913]">{queueCount}</strong>
          </span>
          <label className="flex items-center gap-2 text-sm">
            <span className="sr-only">Active role</span>
            <select
              aria-label="Active role"
              className="rounded-md border border-white/30 bg-[#006b88] px-3 py-2 text-white"
              value={role}
              onChange={(event) => onRoleChange(event.target.value)}
            >
              <option value="Doctor">Doctor</option>
              <option value="Reception">Reception</option>
            </select>
          </label>
        </div>
      </div>
      <div className="h-1 bg-[#FDB913]" />
    </header>
  );
}
