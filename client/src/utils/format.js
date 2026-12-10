// Helpers that turn raw values from the API into text for the screen.

// Prices per 1M tokens, e.g. ₹0.10 or ₹0.375
export function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);
}

// Calculated costs can be tiny, so small amounts get more decimals
export function formatCost(value) {
  let digits = 2;
  if (value > 0 && value < 0.01) {
    digits = 6;
  } else if (value < 1) {
    digits = 4;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: digits,
  }).format(value);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatContext(tokens) {
  if (!tokens) {
    return 'Not published';
  }
  if (tokens >= 1000000) {
    return `${tokens / 1000000}M tokens`;
  }
  return `${Math.round(tokens / 1000)}K tokens`;
}

export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

// "prompt-caching" -> "Prompt caching"
export function formatCapability(capability) {
  const text = capability.replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// "https://www.example.com/page" -> "example.com"
export function getHostname(url) {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}
