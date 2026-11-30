import billboard from './billboard.webp';

// One control layer, on the street (fahmi's story frame 404:20333, 852 x 524): the campaign's billboard by a park at
// dusk, "One control layer. Predictable operations." A photograph, shown as it is.
export default function Billboard() {
  return (
    <div className="av" style={{ position: 'relative', width: 852, height: 524, overflow: 'hidden', background: '#1d2a33' }}>
      <img alt="" src={billboard} style={{ position: 'absolute', inset: 0, width: 852, height: 524 }} />
    </div>
  );
}
