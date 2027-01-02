// Made for January 2, 2027. Original artwork: no band or venue logos.
export function HundredthNight() {
  const rays = Array.from({ length: 24 }, (_, index) => index * 15);
  return (
    <svg viewBox="0 0 360 190" role="img" aria-label="100th night at MSG!" style={{ display: 'block', width: '100%', maxWidth: '26rem', margin: '0.75rem auto 0' }}>
      <defs><clipPath id="arena"><rect width="360" height="190" rx="16" /></clipPath></defs>
      <g clipPath="url(#arena)">
        <rect width="360" height="190" fill="#2b2760" />
        {rays.map((angle, index) => (
          <path key={angle} d="M180 84 L160 -190 L200 -190 Z" fill={['#ff5a4f', '#ffb52e', '#35c9a5', '#4fb3ff'][index % 4]} opacity="0.5" transform={`rotate(${angle} 180 84)`} />
        ))}
        <circle cx="180" cy="84" r="76" fill="#17153a" />
        <circle cx="180" cy="84" r="68" fill="none" stroke="#ffb52e" strokeWidth="5" strokeDasharray="0.1 11.77" strokeLinecap="round" />
      </g>
      <g textAnchor="middle" fontFamily="'Avenir Next Condensed', 'Arial Narrow', 'Roboto Condensed', system-ui, sans-serif" fontWeight="900">
        <text x="170" y="104" fontSize="58" fill="#ffb52e">100</text>
        <text x="231" y="80" fontSize="20" fill="#fff8e7">th</text>
        <path d="M34 128 H326 L312 150 L326 172 H34 L48 150 Z" fill="#fff8e7" />
        <text x="180" y="161" fontSize="31" fill="#17153a">NIGHT AT MSG!</text>
      </g>
    </svg>
  );
}
