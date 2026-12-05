export const contentSecurityPolicy = (directives) =>
  Object.entries(directives)
    .map(([directive, sources]) => [directive, ...[sources].flat()].join(" "))
    .join("; ");

// shared baseline for both sites: no inline scripts, external origins only where listed
export const baselinePolicy = {
  "default-src": "'self'",
  "script-src": "'self'",
  "style-src": ["'self'", "https://fonts.bunny.net"],
  "style-src-attr": "'unsafe-inline'",
  "font-src": ["'self'", "https://fonts.bunny.net"],
  "img-src": ["'self'", "data:"],
  // github.com/user-attachments redirects to github's s3 bucket, csp also checks the redirect target
  "media-src": [
    "https://github.com",
    "https://*.githubusercontent.com",
    "https://github-production-user-asset-6210df.s3.amazonaws.com",
  ],
  "object-src": "'none'",
  "base-uri": "'self'",
  "form-action": "'none'",
  "frame-ancestors": "'none'",
};
