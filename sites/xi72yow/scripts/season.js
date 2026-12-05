export const SEASONS = ["winter", "newyear", "valentine", "spring", "summer", "autumn", "halloween", "nikolaus", "christmas", "birthday"];

export const isDevHost = ["localhost", "127.0.0.1"].includes(location.hostname);

function seasonOf(date) {
  const month = date.getMonth();
  const day = date.getDate();
  if (month === 1 && day === 14) return "valentine";
  if (month === 5 && day === 15) return "birthday";
  if (month === 9 && day >= 25) return "halloween";
  if (month === 11 && day === 6) return "nikolaus";
  if (month === 11 && day >= 24 && day <= 26) return "christmas";
  if (month === 0 && day <= 7) return "newyear";
  if (month >= 10 || month <= 1) return "winter";
  if (month <= 4) return "spring";
  if (month <= 7) return "summer";
  return "autumn";
}

// on dev hosts `?season=<name>` previews any effect
export function currentSeason(date = new Date()) {
  const override = isDevHost && new URLSearchParams(location.search).get("season");
  return SEASONS.includes(override) ? override : seasonOf(date);
}
