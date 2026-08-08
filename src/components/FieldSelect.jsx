export default function FieldSelect({
  label,
  options,
  value,
  onChange,
  disabled = false,
}) {
  return (
    <label className="block py-6">
      <span className="mb-3 block text-xs font-medium uppercase tracking-widest2 text-sage">
        {label}
      </span>
      <div className="relative">
        <select
          className="w-full appearance-none rounded-none border-0 border-b border-line bg-transparent py-3 pr-8 font-display text-2xl text-cream focus:border-gold focus:outline-none disabled:text-sageDim"
          value={value}
          onChange={onChange}
          disabled={disabled}
        >
          {options.map((option) => {
            const isOptionSupported = option.supported !== false
            return (
              <option
                key={option.id}
                value={option.id}
                disabled={!isOptionSupported}
                className="bg-surface text-cream"
              >
                {option.label}
                {isOptionSupported ? '' : ' (Coming later)'}
              </option>
            )
          })}
        </select>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 text-gold"
        >
          ▾
        </span>
      </div>
    </label>
  )
}
