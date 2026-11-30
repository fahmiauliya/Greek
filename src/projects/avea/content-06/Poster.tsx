import { ease, useOn } from '../kit';
import poster from './poster.webp';

// A poster in Avea blue (fahmi's story frame 404:20336, 456 x 524): the brand poster, the robot in front of AVEA,
// pinned on Avea's blue. Once on screen it comes up a touch; then it rests.
export default function Poster() {
  const on = useOn(120);
  return (
    <div className="av" style={{ position: 'relative', width: 456, height: 524, overflow: 'hidden', background: '#4139fa' }}>
      <img alt="" src={poster} style={{ position: 'absolute', left: 82, top: 43, width: 292, height: 438,
        opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(10px)', transition: ease(['opacity', 'transform'], 1100, 150) }} />
    </div>
  );
}
