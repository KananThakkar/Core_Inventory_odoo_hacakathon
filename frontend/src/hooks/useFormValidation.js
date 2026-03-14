// Form validation hook — mirrors backend constraints for instant feedback

const LOGIN_ID_REGEX = /^[a-zA-Z0-9]{6,12}$/
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{8,}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Validates a single field and returns an error string or empty string.
 */
export function validateField(name, value) {
  switch (name) {
    case 'loginId':
      if (!value) return 'Login ID is required'
      if (value.length < 6) return 'Login ID must be at least 6 characters'
      if (value.length > 12) return 'Login ID must be at most 12 characters'
      if (!LOGIN_ID_REGEX.test(value)) return 'Login ID must be alphanumeric (6-12 characters)'
      return ''

    case 'email':
      if (!value) return 'Email is required'
      if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address'
      return ''

    case 'password':
      if (!value) return 'Password is required'
      if (value.length < 8) return 'Password must be at least 8 characters'
      if (!/[a-z]/.test(value)) return 'Password must contain a lowercase letter'
      if (!/[A-Z]/.test(value)) return 'Password must contain an uppercase letter'
      if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) return 'Password must contain a special character'
      return ''

    case 'rePassword':
      if (!value) return 'Please re-enter your password'
      return '' // Cross-field check is done in the component

    default:
      return ''
  }
}

/**
 * Validates all fields in a form data object.
 * Returns { isValid, errors } where errors is { fieldName: errorString }
 */
export function validateForm(formData) {
  const errors = {}
  let isValid = true

  for (const [key, value] of Object.entries(formData)) {
    const error = validateField(key, value)
    if (error) {
      errors[key] = error
      isValid = false
    }
  }

  return { isValid, errors }
}
