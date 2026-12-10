// Checks the cost simulator inputs. The server checks them again,
// but this gives the user instant feedback.

const FIELD_RULES = [
  { name: 'inputTokens', label: 'Input tokens', min: 0 },
  { name: 'outputTokens', label: 'Output tokens', min: 0 },
  { name: 'requestsPerDay', label: 'Requests per day', min: 0 },
  { name: 'days', label: 'Number of days', min: 1 },
];

export function validateWorkload(values) {
  const errors = {};

  FIELD_RULES.forEach((rule) => {
    const raw = values[rule.name];
    const value = Number(raw);

    if (raw === '' || Number.isNaN(value)) {
      errors[rule.name] = `${rule.label} is required`;
    } else if (!Number.isInteger(value)) {
      errors[rule.name] = `${rule.label} must be a whole number`;
    } else if (value < rule.min) {
      errors[rule.name] = rule.min === 0 ? `${rule.label} cannot be negative` : `${rule.label} must be at least ${rule.min}`;
    }
  });

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

// The form keeps strings; the API wants numbers
export function workloadToNumbers(values) {
  return {
    inputTokens: Number(values.inputTokens),
    outputTokens: Number(values.outputTokens),
    requestsPerDay: Number(values.requestsPerDay),
    days: Number(values.days),
  };
}
