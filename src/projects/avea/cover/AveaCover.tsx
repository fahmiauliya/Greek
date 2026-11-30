import cover from './cover.webp';

// The Avea cover (fahmi's control-layer poster cover v2, his frame 381:135117 / "Avea · story v2" 404:15729, 836 x 627):
// the blue "End chaos with a single control layer" poster over the grey board lines, exported at 2x from his Figma.
export const COVER_SIZE: [number, number] = [836, 627];

export function AveaCoverScene() {
  return (
    <div className="av" style={{ position: 'relative', width: 836, height: 627, overflow: 'hidden', background: '#fff' }}>
      <img alt="" src={cover} style={{ position: 'absolute', inset: 0, width: 836, height: 627, display: 'block' }} />
    </div>
  );
}
