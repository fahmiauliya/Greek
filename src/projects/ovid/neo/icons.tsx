// Icons exported from the Figma file (Portfolio 2026, node 701:17415).

export const IconMore = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M3.33255 9.13288C3.95847 9.13288 4.46589 8.62547 4.46589 7.99954C4.46589 7.37362 3.95847 6.86621 3.33255 6.86621C2.70663 6.86621 2.19922 7.37362 2.19922 7.99954C2.19922 8.62547 2.70663 9.13288 3.33255 9.13288Z" fill="#111111" />
    <path d="M7.99857 9.13288C8.62449 9.13288 9.1319 8.62547 9.1319 7.99954C9.1319 7.37362 8.62449 6.86621 7.99857 6.86621C7.37264 6.86621 6.86523 7.37362 6.86523 7.99954C6.86523 8.62547 7.37264 9.13288 7.99857 9.13288Z" fill="#111111" />
    <path d="M12.6685 9.13288C13.2944 9.13288 13.8018 8.62547 13.8018 7.99954C13.8018 7.37362 13.2944 6.86621 12.6685 6.86621C12.0426 6.86621 11.5352 7.37362 11.5352 7.99954C11.5352 8.62547 12.0426 9.13288 12.6685 9.13288Z" fill="#111111" />
  </svg>
);

export const IconClose = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M4.00195 3.99902L12.002 11.999M12.002 3.99902L4.00195 11.999" stroke="#111111" strokeLinecap="round" />
  </svg>
);

export const IconArrowUp = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
    <path d="M8.0013 12.6663V3.33301M12.3346 7.66634L8.0013 3.33301L3.66797 7.66634" stroke="white" strokeWidth="1.14286" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Step icon: dashed "pending" ring that morphs into the solid "done" check. */
export function StepIcon({ done, spin }: { done: number; spin: number }) {
  // done: 0 → 1 transition progress. spin: degrees for the pending ring.
  const check = Math.max(0, Math.min(1, (done - 0.35) / 0.65));
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <g opacity={0.6 * (1 - done)} transform={`rotate(${spin} 7 7)`}>
        <path d="M6.99961 13.3996C10.5342 13.3996 13.3996 10.5342 13.3996 6.99961C13.3996 3.46499 10.5342 0.599609 6.99961 0.599609C3.46499 0.599609 0.599609 3.46499 0.599609 6.99961C0.599609 10.5342 3.46499 13.3996 6.99961 13.3996Z" stroke="#2C4763" strokeDasharray="2 2" />
      </g>
      <path d="M7.00039 8.60039C7.88405 8.60039 8.60039 7.88405 8.60039 7.00039C8.60039 6.11673 7.88405 5.40039 7.00039 5.40039C6.11673 5.40039 5.40039 6.11673 5.40039 7.00039C5.40039 7.88405 6.11673 8.60039 7.00039 8.60039Z" fill="#2C4763" opacity={0.6 * (1 - done)} transform={`translate(7 7) scale(${1 - done}) translate(-7 -7)`} />
      <path d="M6.99961 13.3996C10.5342 13.3996 13.3996 10.5342 13.3996 6.99961C13.3996 3.46499 10.5342 0.599609 6.99961 0.599609C3.46499 0.599609 0.599609 3.46499 0.599609 6.99961C0.599609 10.5342 3.46499 13.3996 6.99961 13.3996Z" stroke="#2C4763" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, done / 0.6)} transform="rotate(-90 7 7)" />
      <path d="M4.19922 7.19961L6.09922 9.09961L9.89922 5.09961" stroke="#2C4763" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} />
    </svg>
  );
}

export function Marker({ current }: { current?: boolean }) {
  return (
    <svg width="11" height="15" viewBox="0 0 11 15" fill="none" aria-hidden>
      <circle cx="5.5" cy="9.5" r="4.9" fill={current ? '#2C4763' : 'white'} stroke="#2C4763" strokeWidth="1.2" />
    </svg>
  );
}
