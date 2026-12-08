// Google Gemini API availability reviewed 2026-12-04:
// https://aistudio.google.com/docs/available-regions
// https://aistudio.google.com/docs/terms
// Only reviewed free-tier regions. Excludes the EEA/CH/UK and holds EU/UK
// territories pending jurisdiction review. Unlisted or unknown locations fail closed.
const geminiFreeRegions = new Set(`
  AD AE AG AL AM AO AQ AR AS AU AZ BA BB BD BF BH BI BJ BN BO BR BS BT BW
  BZ CA CC CD CF CG CI CK CL CM CO CR CV CX DJ DM DO DZ EC EG EH ER ET FJ
  FM FO GA GD GE GH GL GM GN GQ GT GU GW GY HM HN HT ID IL IN IQ JM JO JP
  KE KG KH KI KM KN KR KW KZ LA LB LC LK LR LS LY MA MC MD ME MG MH MK ML
  MN MP MR MU MV MW MX MY MZ NA NE NF NG NI NP NR NU NZ OM PA PE PG PH PK
  PR PS PW PY QA RS RW SA SB SC SD SG SL SM SN SO SR SS ST SV SY SZ TD TG
  TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VI VN VU
  WS XK YE ZA ZM ZW
`.trim().split(/\s+/));

export function readingProviderFor(country) {
  return geminiFreeRegions.has(country) ? 'gemini' : null;
}
