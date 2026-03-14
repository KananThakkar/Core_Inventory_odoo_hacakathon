// Reusable input field component with label, error display, and Tailwind styling

function InputField({ id, label, type = 'text', value, onChange, placeholder, error, name }) {
  return (
    <div className="mb-5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-gray-700 mb-1.5"
      >
        {label}
      </label>
      <input
        id={id}
        name={name || id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full px-4 py-2.5 border rounded-lg text-sm transition-colors duration-200 outline-none
          ${error
            ? 'border-red-400 focus:border-red-500 bg-red-50/50'
            : 'border-gray-300 focus:border-gray-500 bg-white'
          }`}
      />
      {error && (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      )}
    </div>
  )
}

export default InputField
