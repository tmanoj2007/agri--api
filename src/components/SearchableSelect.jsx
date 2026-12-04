import { useId, useRef, useState } from 'react'

export default function SearchableSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Search or select',
  emptyMessage = 'No matching options',
  disabled = false,
}) {
  const generatedId = useId()
  const inputRef = useRef(null)
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const selectedOption = options.find((option) => option.value === value)
  const filteredOptions = options.filter((option) =>
    option.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  )

  function chooseOption(option) {
    onChange(option.value)
    setQuery('')
    setIsOpen(false)
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      setIsOpen(false)
      setQuery('')
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setIsOpen(true)
      setActiveIndex((index) => Math.min(index + 1, filteredOptions.length - 1))
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    }

    if (event.key === 'Enter' && isOpen && filteredOptions[activeIndex]) {
      event.preventDefault()
      chooseOption(filteredOptions[activeIndex])
    }
  }

  return (
    <div className="searchable-select">
      <label className="searchable-select-label" htmlFor={generatedId}>{label}</label>
      <input
        ref={inputRef}
        id={generatedId}
        type="search"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={isOpen}
        aria-controls={`${generatedId}-options`}
        aria-activedescendant={isOpen && filteredOptions[activeIndex] ? `${generatedId}-option-${filteredOptions[activeIndex].value}` : undefined}
        value={isOpen ? query : selectedOption?.label ?? ''}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => {
          setQuery('')
          setIsOpen(true)
          setActiveIndex(0)
        }}
        onChange={(event) => {
          setQuery(event.target.value)
          setIsOpen(true)
          setActiveIndex(0)
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setIsOpen(false)
          setQuery('')
        }}
      />
      {isOpen && !disabled && (
        <ul className="searchable-select-options" id={`${generatedId}-options`} role="listbox" aria-label={label}>
          {filteredOptions.length > 0 ? filteredOptions.map((option, index) => (
            <li
              className={index === activeIndex ? 'active' : ''}
              id={`${generatedId}-option-${option.value}`}
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => chooseOption(option)}
            >
              {option.label}
            </li>
          )) : (
            <li className="searchable-select-empty" role="presentation">{emptyMessage}</li>
          )}
        </ul>
      )}
    </div>
  )
}
