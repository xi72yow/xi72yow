// snapshot of github language bytes across all public non-fork repos, no longer refreshed automatically
export const languages = [
  { name: "Rust", percentage: 26.2, color: "#dea584" },
  { name: "JavaScript", percentage: 26.1, color: "#f1e05a" },
  { name: "HTML", percentage: 17.9, color: "#e34c26" },
  { name: "TypeScript", percentage: 9, color: "#3178c6" },
  { name: "Shell", percentage: 6, color: "#89e051" },
  { name: "Astro", percentage: 5 },
  { name: "CSS", percentage: 3, color: "#563d7c" },
  { name: "Python", percentage: 2, color: "#3572A5" },
  { name: "WGSL", percentage: 1.1 },
  { name: "Go", percentage: 1.1, color: "#00ADD8" },
  { name: "C++", percentage: 0.7 },
  { name: "Makefile", percentage: 0.7 },
  { name: "Dockerfile", percentage: 0.5, color: "#384d54" },
  { name: "C", percentage: 0.4, color: "#555555" },
  { name: "TeX", percentage: 0.3 },
].map((language) => ({ color: "#6b7280", ...language }));
