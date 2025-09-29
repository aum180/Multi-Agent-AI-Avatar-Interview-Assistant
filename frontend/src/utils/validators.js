// Email validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Check if value is not empty
export const isNotEmpty = (value) => {
  return value !== null && value !== undefined && value.trim() !== "";
};

// Minimum length validation
export const hasMinLength = (value, minLength) => {
  return value && value.length >= minLength;
};

// Maximum length validation
export const hasMaxLength = (value, maxLength) => {
  return value && value.length <= maxLength;
};

// File type validation
export const isValidFileType = (file, allowedTypes) => {
  if (!file) return false;

  // Extract file extension
  const extension = file.name.split(".").pop().toLowerCase();

  // Check using MIME type or extension
  return allowedTypes.some((type) => {
    if (type.startsWith(".")) {
      return extension === type.substring(1);
    } else {
      return file.type === type;
    }
  });
};

// File size validation
export const isValidFileSize = (file, maxSizeInBytes) => {
  if (!file) return false;

  return file.size <= maxSizeInBytes;
};

// Form validation with rules
export const validateForm = (formData, validationRules) => {
  const errors = {};

  for (const field in validationRules) {
    const value = formData[field];
    const rules = validationRules[field];

    for (const rule of rules) {
      const { type, message, ...params } = rule;

      let isValid = true;

      switch (type) {
        case "required":
          isValid = isNotEmpty(value);
          break;
        case "email":
          isValid = isValidEmail(value);
          break;
        case "minLength":
          isValid = hasMinLength(value, params.length);
          break;
        case "maxLength":
          isValid = hasMaxLength(value, params.length);
          break;
        default:
          isValid = true;
      }

      if (!isValid) {
        errors[field] = message;
        break;
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
