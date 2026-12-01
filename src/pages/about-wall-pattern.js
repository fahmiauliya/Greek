// The About wall's carved pattern (fahmi, Dec 1): the Figma frame "About wall v4 - worn" (Portfolio v1.0, 719:11133,
// his pick) drawn by the browser as vector shapes. The same seeded generators that built the Figma frame run here: the
// layout (stems, loops, olive branches, trees and columns) and then the hand carving that wore them; nothing is a picture.
// The Figma frame is 1440 wide with three 900 px sections. On the page every point keeps its place inside its own
// section (across by the page's width, down by that section's real height), so each section has its own part of the
// drawing and the stems still cross the borders in one piece. The shapes themselves are never squeezed: they are drawn
// at one size for the whole page, chosen so the wall stays as full as in the frame.
// wallSvg(width, tops, tone) -> the svg element: tops = the three sections' tops and the page's end (px from the
// wall's top), tone = 'light' | 'dark'. The same in three steps (so the shapes can be worked out off the page's thread
// and shared by both tones): wallGeo(width, tops), wearUrl(geo), wallSvgFrom(geo, tone, wear).

const FRAME_W = 1440, FRAME_H = 900;
const SIZE = 0.85;                      // the branches and lines a little smaller than in the frame (a quieter wall)

// the layout (frame px): stems = points the line runs through, a second line beside it (dbl: gap, from, to along the
// stem), clusters of olive branches (from, to along the stem, how many, smallest and biggest size); ovals = the loops
// (centre, radii, turn); motifs = [part, x, y of its foot, turn in degrees, size]: 6, 7 olive trees, 8 column, 9 broken column
const LAYOUT = {
  seed: 3,
  stems: [
    { pts: [[-60, 140], [80, 220], [170, 360], [190, 520]], dir: 1, clusters: [[0.30, 0.95, 5, 1.2, 2.2]] },
    { pts: [[1500, -40], [1360, 90], [1250, 260], [1230, 450], [1280, 620], [1380, 760], [1500, 860]], dir: -1, dbl: [3, 0.15, 0.6], clusters: [[0.05, 0.40, 5, 1.2, 2.2]] },
    { pts: [[-60, 1000], [90, 1100], [190, 1270], [220, 1460], [190, 1640], [150, 1820], [120, 2000], [110, 2200], [60, 2380], [-60, 2470]], dir: 1, dbl: [3, 0.1, 0.4],
      clusters: [[0.08, 0.25, 5, 1.2, 2.4], [0.40, 0.52, 3, 1.0, 1.8]] },
    { pts: [[1500, 1900], [1380, 2000], [1300, 2160], [1310, 2350], [1360, 2490]], dir: 1, clusters: [[0.05, 0.35, 4, 1.1, 2.0]] },
  ],
  ovals: [[1300, 1715, 210, 56, -8], [150, 2620, 170, 48, 8]],
  motifs: [[6, 90, 860, -3, 2.6], [8, 1320, 780, 3, 2.4], [7, 1300, 1730, 2, 2.8], [8, 140, 2660, -3, 2.4], [9, 1310, 2660, 4, 2.4]],
};

// the parts (the Figma components on the board "Wall pattern - parts"): 4, 5 = small olive branch curling left, right
// (the trees' leaves); 6, 7 = olive tree A, B; 8 = column; 9 = broken column. f = filled shapes, s = 1 px lines,
// n = the small branches placed on a tree [part, a, b, x, c, d, y]
const PARTS = {
  4: {
    f: [
      'M3.2 10.9C2.6 7.9 5.1 4.5 8 3.1C7.6 6.1 5.8 9.8 3.2 10.9Z',
      'M4.7 10.8C7.3 11.7 9.6 15.2 10.3 18.1C7.2 17 4.5 13.9 4.7 10.8Z',
      'M11.6 9.8C10.8 7.3 12.6 4.2 14.9 2.8C14.8 5.3 13.6 8.6 11.6 9.8Z',
      'M13.1 9.4C15.4 9.5 18 11.8 19.3 14C16.5 13.8 13.6 12 13.1 9.4Z',
      'M19.6 7.1C18.9 5.2 20 2.8 21.7 1.6C21.8 3.5 21.1 6.1 19.6 7.1Z',
      'M21 6.5C22.8 6.2 25.1 7.4 26.5 8.8C24.4 9.2 21.9 8.3 21 6.5Z',
      'M21.5 6.3C22.6 4.3 25.7 3.3 28.1 3.5C26.6 5.4 23.7 6.9 21.5 6.3Z',
    ],
    s: ['M1 11C1.9 10.9 4.5 10.9 6.2 10.7C8 10.5 9.7 10.2 11.4 9.8C13.2 9.4 14.8 8.9 16.5 8.3C18.2 7.8 20.6 6.7 21.5 6.3'],
  },
  5: {
    f: [
      'M3.2 8.1C3.1 5 6 2.1 9.1 1.1C8.2 4 5.9 7.3 3.2 8.1Z',
      'M4.7 8.2C7.3 9.2 9.2 12.8 9.8 15.7C6.8 14.4 4.2 11.2 4.7 8.2Z',
      'M11.6 9.2C12.2 6.7 15.1 5 17.8 4.9C16.5 7 13.9 9.2 11.6 9.2Z',
      'M13.1 9.6C15.1 10.7 16.3 13.9 16.5 16.3C14.1 15 12.4 12.1 13.1 9.6Z',
      'M19.6 11.9C20.4 10 22.9 9.1 25.1 9.4C23.8 10.8 21.4 12.2 19.6 11.9Z',
      'M21 12.5C22.4 13.6 23.1 16.2 22.9 18.2C21.2 16.8 20.2 14.3 21 12.5Z',
      'M21.5 12.7C23.7 12.1 26.6 13.6 28.1 15.5C25.7 15.7 22.6 14.7 21.5 12.7Z',
    ],
    s: ['M1 8C1.9 8.1 4.5 8.1 6.2 8.3C8 8.5 9.7 8.8 11.4 9.2C13.2 9.6 14.8 10.1 16.5 10.7C18.2 11.2 20.6 12.3 21.5 12.7'],
  },
  6: {
    f: [
      'M75.4 139.9C74.9 138 73.2 132 72.6 128.4C71.9 124.9 71.1 121.9 71.5 118.6C71.8 115.3 74 112.6 74.8 108.6C75.6 104.6 76.7 98.9 76.3 94.6C76 90.4 73.5 85 72.9 83.1L66.1 84.7C66.5 86.6 68.3 92.6 68.3 96C68.3 99.4 67.3 101.5 66.1 104.9C64.9 108.4 61.9 112.6 61 116.8C60.2 121.1 60.7 126.2 61 130.4C61.2 134.6 62.3 140.2 62.6 142.1L75.4 139.9Z',
      'M64.5 130.9C63.8 131.8 61.8 134.9 60.4 136.6C59 138.3 57.8 140 56 141.2C54.2 142.4 51.8 143 49.6 143.8C47.4 144.7 44 145.8 42.9 146.2L43.1 146.8C44.2 146.6 47.7 146 50 145.5C52.4 144.9 54.9 144.8 57.1 143.8C59.3 142.7 61.5 140.8 63.3 139.2C65.2 137.6 67.5 135 68.3 134.1L64.5 130.9Z',
      'M65.8 131.7C65.5 132.6 64.6 135.4 64 137.2C63.4 138.9 62.8 140.7 62 142.4C61.2 144.1 60.2 145.7 59.2 147.2C58.2 148.8 56.4 151 55.8 151.8L56.2 152.2C56.9 151.5 59.1 149.6 60.4 148.2C61.7 146.7 63 145.2 64.1 143.6C65.2 142 66.1 140.2 67 138.4C68 136.7 69.2 134.2 69.6 133.3L65.8 131.7Z',
      'M67.5 132.8C67.7 133.7 68.3 136.3 68.8 138.1C69.2 139.8 69.7 141.6 70.2 143.3C70.7 145.1 71.2 146.8 71.8 148.5C72.4 150.2 73.4 152.8 73.7 153.6L74.3 153.4C74.1 152.5 73.5 149.9 73.2 148.2C72.9 146.4 72.6 144.6 72.4 142.9C72.2 141.1 72 139.3 71.9 137.6C71.7 135.8 71.5 133.1 71.5 132.2L67.5 132.8Z',
      'M68.9 133.5C69.5 134.4 71.1 136.9 72.3 138.6C73.5 140.3 74.7 142.1 76.2 143.6C77.7 145.1 79.4 146.3 81.1 147.5C82.8 148.7 85.5 150.2 86.3 150.8L86.7 150.2C85.9 149.6 83.5 147.7 82 146.4C80.6 145 79.2 143.6 78 142.1C76.9 140.5 76 138.8 75.1 137C74.2 135.2 73 132.4 72.6 131.5L68.9 133.5Z',
      'M70 134.1C70.9 135 73.4 137.7 75.4 139.3C77.4 140.8 79.8 142.7 82.2 143.6C84.5 144.6 87.1 144.5 89.6 144.8C92.1 145.2 95.7 145.6 96.9 145.8L97.1 145.2C95.9 144.9 92.3 143.9 89.9 143.2C87.6 142.5 85 142.2 83 141.1C81.1 140 79.7 138.4 78.1 136.7C76.5 135 74.3 131.8 73.6 130.9L70 134.1Z',
      'M71.4 81.9C70.3 80.9 67.1 77.6 64.7 75.6C62.4 73.5 60 71.1 57.2 69.5C54.5 67.9 51.2 66.6 48.1 65.8C45 64.9 41.9 64.8 38.7 64.5C35.6 64.1 31 63.9 29.5 63.7L29.3 64.7C30.8 65 35.5 65.7 38.5 66.3C41.5 67 44.6 67.4 47.4 68.5C50.1 69.5 52.7 70.7 55 72.5C57.4 74.2 59.3 76.5 61.4 78.8C63.5 81 66.5 84.7 67.6 85.8L71.4 81.9Z',
      'M72 82.8C71.2 81 68.9 75.6 67.3 72C65.6 68.4 64 64.7 62 61.2C60.1 57.7 57.9 54.2 55.5 51C53.1 47.8 50.4 44.9 47.8 41.9C45.1 38.9 41.1 34.5 39.8 33.1L39 33.7C40.2 35.3 43.9 39.9 46.3 43.1C48.6 46.2 51.1 49.4 53.2 52.6C55.3 55.9 57.1 59.3 58.7 62.8C60.4 66.3 61.6 70 63 73.7C64.4 77.4 66.3 83.1 67 84.9L72 82.8Z',
      'M72.2 83.8C72.1 82 71.6 76.5 71.3 72.9C71 69.3 70.7 65.7 70.4 62.1C70.2 58.5 70 55 69.9 51.4C69.8 47.8 69.8 44.1 69.8 40.5C69.7 36.9 69.7 31.4 69.7 29.6L68.7 29.6C68.6 31.4 68.1 36.8 67.9 40.4C67.6 44.1 67.3 47.7 67.1 51.3C66.9 54.9 66.8 58.6 66.7 62.2C66.7 65.9 66.7 69.5 66.7 73.1C66.7 76.8 66.7 82.2 66.8 84L72.2 83.8Z',
      'M72.1 84.8C72.6 83 74.1 77.6 75.1 74.1C76.2 70.5 77.2 67 78.4 63.6C79.7 60.2 81.1 56.9 82.7 53.6C84.3 50.4 86.2 47.2 88 44C89.8 40.8 92.7 36 93.7 34.4L92.8 33.9C91.8 35.4 88.5 39.9 86.4 43C84.3 46 82.1 49 80.2 52.2C78.3 55.5 76.5 58.8 75 62.2C73.4 65.6 72.1 69.2 70.8 72.6C69.4 76.1 67.5 81.3 66.9 83L72.1 84.8Z',
      'M71.6 85.7C72.4 84.5 74.8 81 76.5 78.9C78.1 76.8 79.7 74.6 81.6 72.8C83.5 71.1 85.6 69.8 87.9 68.6C90.2 67.4 92.9 66.6 95.4 65.7C98 64.7 102 63.5 103.3 63L103 62.1C101.6 62.4 97.6 63.2 94.9 63.8C92.2 64.5 89.5 65 86.8 66C84.2 67 81.4 68.4 79.1 70.1C76.8 71.8 74.8 74 72.9 76C70.9 78 68.3 81.1 67.4 82.1L71.6 85.7Z',
    ],
    s: [],
    n: [
      [5,-0.991,-0.131,57.4,0.131,-0.991,78.2],[4,-0.083,0.997,44.5,-0.997,-0.083,72.3],[5,-0.844,-0.536,52,0.536,-0.844,73.1],[4,-0.402,0.915,37.2,-0.915,-0.402,72.2],[5,-0.745,-0.667,44.7,0.667,-0.745,70.7],
      [4,-0.452,0.892,29.3,-0.892,-0.452,71.3],[5,-0.997,0.074,29.8,-0.074,-0.997,72.3],[5,-0.902,0.431,57.3,-0.431,-0.902,68.6],[4,0.351,0.936,49.2,-0.936,0.351,58],[5,-0.998,-0.062,55.1,0.062,-0.998,58.8],
      [4,-0.039,0.999,42.7,-0.999,-0.039,52.3],[5,-0.997,-0.084,48.7,0.084,-0.997,50.4],[4,0.256,0.967,36.1,-0.967,0.256,40.6],[4,-0.592,0.806,31.1,-0.806,-0.592,40.7],[5,-0.775,0.632,64.3,-0.632,-0.775,67.9],
      [4,0.56,0.828,58.9,-0.828,0.56,55.8],[5,-0.831,0.556,64.9,-0.556,-0.831,57.5],[4,0.765,0.644,60.7,-0.644,0.765,42.5],[5,-0.739,0.674,64.2,-0.674,-0.739,47.1],[4,0.889,0.459,62.9,-0.459,0.889,31.2],
      [4,-0.09,0.996,58.4,-0.996,-0.09,31.6],[5,-0.455,0.891,70.4,-0.891,-0.455,66.4],[4,0.906,0.423,71.5,-0.423,0.906,52.4],[5,-0.264,0.965,74.5,-0.965,-0.264,55],[4,0.97,0.244,78.3,-0.244,0.97,41.5],
      [5,-0.281,0.96,79.8,-0.96,-0.281,46.7],[4,0.97,0.245,83.6,-0.245,0.97,33],[5,0.58,0.815,86.2,-0.815,0.58,30.4],[5,0.042,0.999,72.9,-0.999,0.042,71.6],[4,0.982,-0.191,82,0.191,0.982,59.9],
      [5,0.486,0.874,80.6,-0.874,0.486,64],[4,0.928,-0.373,91.3,0.373,0.928,56.4],[5,0.179,0.984,87.1,-0.984,0.179,64.3],[4,0.72,-0.694,102.1,0.694,0.72,56.1],[5,0.911,0.411,98.9,-0.411,0.911,55.7],
    ],
  },
  7: {
    f: [
      'M64.5 131.5C64.2 129.7 63.1 124 62.9 120.8C62.7 117.5 62.3 114.9 63 112C63.8 109 66 106.8 67.3 103.3C68.6 99.8 70.6 95 70.9 91C71.2 87 69.5 81.5 69.2 79.6L62.2 80.3C62.3 82 63.2 87.5 62.7 90.5C62.2 93.5 60.9 95.4 59.3 98.5C57.7 101.5 54.3 104.9 52.9 108.8C51.5 112.6 51.4 117.6 51.1 121.5C50.9 125.5 51.5 130.6 51.5 132.5L64.5 131.5Z',
      'M53.5 121.9C52.8 122.8 50.8 125.9 49.4 127.6C48 129.3 46.8 131 45 132.2C43.2 133.4 40.8 134 38.6 134.8C36.4 135.7 33 136.8 31.9 137.2L32.1 137.8C33.2 137.6 36.7 137 39 136.5C41.4 135.9 43.9 135.8 46.1 134.8C48.3 133.7 50.5 131.8 52.3 130.2C54.2 128.6 56.5 126 57.3 125.1L53.5 121.9Z',
      'M54.8 122.7C54.5 123.6 53.6 126.4 53 128.2C52.4 129.9 51.8 131.7 51 133.4C50.2 135.1 49.2 136.7 48.2 138.2C47.2 139.8 45.4 142 44.8 142.8L45.2 143.2C45.9 142.5 48.1 140.6 49.4 139.2C50.7 137.7 52 136.2 53.1 134.6C54.2 133 55.1 131.2 56 129.4C57 127.7 58.2 125.2 58.6 124.3L54.8 122.7Z',
      'M56.5 123.8C56.7 124.7 57.3 127.3 57.8 129.1C58.2 130.8 58.6 132.6 59.1 134.3C59.6 136.1 60.2 137.8 60.8 139.5C61.4 141.2 62.4 143.8 62.7 144.6L63.3 144.4C63.1 143.5 62.5 140.9 62.2 139.2C61.9 137.4 61.6 135.6 61.4 133.9C61.2 132.1 61 130.3 60.9 128.6C60.7 126.8 60.5 124.1 60.5 123.2L56.5 123.8Z',
      'M57.9 124.5C58.5 125.4 60.1 128 61.3 129.6C62.5 131.3 63.7 133.1 65.2 134.6C66.7 136.1 68.4 137.3 70.1 138.5C71.8 139.7 74.5 141.2 75.3 141.8L75.7 141.2C74.9 140.6 72.5 138.7 71 137.4C69.6 136 68.2 134.6 67 133.1C65.9 131.5 65 129.8 64.1 128C63.2 126.2 62 123.4 61.6 122.5L57.9 124.5Z',
      'M59 125.1C59.9 126 62.4 128.7 64.4 130.3C66.4 131.8 68.8 133.7 71.2 134.6C73.5 135.6 76.1 135.5 78.6 135.8C81.1 136.2 84.7 136.6 85.9 136.8L86.1 136.2C84.9 135.9 81.3 134.9 78.9 134.2C76.6 133.5 74 133.2 72 132.1C70.1 131 68.7 129.4 67.1 127.7C65.5 126 63.3 122.8 62.6 121.9L59 125.1Z',
      'M68 78.5C67.2 77.1 64.8 73 63 70.4C61.1 67.7 59.3 64.7 56.8 62.5C54.4 60.2 51.2 58.4 48.2 56.9C45.2 55.5 42 54.7 38.9 53.7C35.8 52.7 31.2 51.4 29.7 50.9L29.3 51.9C30.8 52.5 35.4 54.2 38.3 55.5C41.2 56.7 44.3 57.9 46.9 59.4C49.5 61 52 62.6 54 64.8C56 67.1 57.4 69.9 59 72.7C60.5 75.4 62.6 79.9 63.4 81.3L68 78.5Z',
      'M68.4 79.4C68 77.6 66.8 72.5 65.9 69C65 65.5 64.2 62 63.2 58.6C62.1 55.1 60.8 51.6 59.4 48.3C58 45 56.4 41.8 54.8 38.6C53.2 35.4 50.7 30.7 49.9 29.1L48.9 29.6C49.6 31.2 51.7 36.1 53 39.4C54.4 42.7 55.7 46 56.8 49.4C57.9 52.7 58.8 56 59.6 59.5C60.3 62.9 60.8 66.4 61.4 69.9C62 73.4 62.7 78.7 63 80.5L68.4 79.4Z',
      'M68.4 80.2C68.5 78.6 68.9 73.8 69.2 70.5C69.4 67.3 69.7 64.1 69.9 60.8C70 57.5 70.2 54.3 70.3 51C70.5 47.8 70.5 44.5 70.6 41.3C70.7 38 70.8 33.2 70.9 31.6L69.9 31.5C69.7 33.1 69.1 37.9 68.7 41.1C68.4 44.4 68 47.6 67.6 50.8C67.1 54 66.7 57.2 66.2 60.4C65.7 63.6 65.1 66.8 64.6 70C64.1 73.2 63.2 78 63 79.6L68.4 80.2Z',
      'M68.2 81.1C68.9 79.4 71 74.2 72.4 70.9C73.8 67.5 75.2 64.1 76.8 60.9C78.4 57.7 80.2 54.5 82.1 51.5C84 48.4 86.3 45.5 88.5 42.6C90.6 39.6 94 35.2 95.1 33.8L94.3 33.1C93.1 34.5 89.4 38.6 87 41.4C84.6 44.1 82.1 46.9 79.8 49.9C77.6 52.8 75.5 56 73.5 59.1C71.6 62.3 69.9 65.7 68.2 68.9C66.5 72.2 64 77.1 63.2 78.8L68.2 81.1Z',
      'M67.7 81.8C68.5 80.9 70.8 77.8 72.3 76C73.9 74.2 75.4 72.4 77.2 71C79.1 69.7 81.2 68.7 83.4 67.9C85.7 67 88.2 66.5 90.5 65.9C93 65.2 96.6 64.4 97.8 64.1L97.6 63.1C96.4 63.2 92.7 63.6 90.2 64C87.7 64.3 85.2 64.5 82.8 65.2C80.3 65.8 77.6 66.6 75.3 67.9C73 69.1 71 71.1 69.1 72.8C67.1 74.5 64.6 77.1 63.7 78L67.7 81.8Z',
    ],
    s: [],
    n: [
      [5,-0.999,0.046,55.3,-0.046,-0.999,71],[4,-0.015,1,43.7,-1,-0.015,64.2],[5,-0.875,-0.484,51.4,0.484,-0.875,64.3],[4,-0.443,0.897,37.2,-0.897,-0.443,63.5],[5,-0.882,-0.472,43.3,0.472,-0.882,61.2],
      [4,-0.453,0.891,29.2,-0.891,-0.453,60.5],[5,-0.91,0.414,27.1,-0.414,-0.91,59.1],[5,-0.882,0.47,58.2,-0.47,-0.882,65.5],[4,0.34,0.94,50.4,-0.94,0.34,55.2],[5,-0.943,0.334,56,-0.334,-0.943,55.7],
      [4,0.32,0.947,47,-0.947,0.32,45.3],[5,-0.958,0.286,52.6,-0.286,-0.958,47],[4,0.157,0.988,42.9,-0.988,0.157,38.3],[4,-0.433,0.901,39.9,-0.901,-0.433,35],[5,-0.52,0.854,61.8,-0.854,-0.52,64.7],
      [4,0.82,0.573,61,-0.573,0.82,51.2],[5,-0.633,0.774,63.5,-0.774,-0.633,55.8],[4,0.886,0.463,63,-0.463,0.886,40.7],[5,-0.701,0.713,64.7,-0.713,-0.701,47.5],[4,0.81,0.587,62.4,-0.587,0.81,32.9],
      [5,0.05,0.999,62.3,-0.999,0.05,32.1],[5,-0.296,0.955,68.3,-0.955,-0.296,62.4],[4,0.99,0.139,73.2,-0.139,0.99,48.3],[5,-0.108,0.994,73.8,-0.994,-0.108,51.6],[4,0.999,-0.036,81,0.036,0.999,38.8],
      [5,-0.055,0.999,79.8,-0.999,-0.055,43.4],[4,0.999,-0.043,87.2,0.043,0.999,30.9],[5,0.692,0.722,88.2,-0.722,0.692,28.6],[5,0.162,0.987,68.8,-0.987,0.162,68.8],[4,0.975,-0.221,78.4,0.221,0.975,58.1],
      [5,0.49,0.872,76.3,-0.872,0.49,63.3],[4,0.822,-0.569,89.2,0.569,0.822,56.7],[5,0.421,0.907,82.7,-0.907,0.421,62.5],[4,0.724,-0.689,97.2,0.689,0.724,56.3],[5,0.961,0.277,94.5,-0.277,0.961,56.2],
    ],
  },
  8: {
    f: [
      'M5 0L39 0L39 4L5 4L5 0Z',
      'M6 5L38 5L33.5 9L10.5 9L6 5Z',
      'M10.5 10L9.3 62.7L8.5 115.3L8 168L10.2 168L10.6 115.3L11.2 62.7L12.2 10L10.5 10Z',
      'M13.2 10L12.2 62.7L11.6 115.3L11.2 168L17.2 168L17.3 115.3L17.6 62.7L17.9 10L13.2 10Z',
      'M18.9 10L18.6 62.7L18.3 115.3L18.2 168L25.8 168L25.7 115.3L25.4 62.7L25.1 10L18.9 10Z',
      'M26.1 10L26.4 62.7L26.7 115.3L26.8 168L32.8 168L32.5 115.3L31.8 62.7L30.8 10L26.1 10Z',
      'M31.8 10L32.8 62.7L33.5 115.3L33.8 168L36 168L35.5 115.3L34.7 62.7L33.5 10L31.8 10Z',
      'M4 169L40 169L40 172L4 172L4 169Z',
      'M0 173L44 173L44 176L0 176L0 173Z',
    ],
    s: [],
  },
  9: {
    f: [
      'M9 0L8.6 36L8.2 66L8 96L10.2 96L10.4 66L10.6 36L11 5.5L9 0Z',
      'M12 5.5L11.6 36L11.4 66L11.2 96L17.2 96L17.2 66L17.3 36L17.5 1.5L12 5.5Z',
      'M18.5 1.5L18.3 36L18.2 66L18.2 96L25.8 96L25.8 66L25.7 36L25.5 7L18.5 1.5Z',
      'M26.5 7L26.7 36L26.8 66L26.8 96L32.8 96L32.6 66L32.4 36L32 3L26.5 7Z',
      'M33 3L33.4 36L33.6 66L33.8 96L36 96L35.8 66L35.4 36L35 0.5L33 3Z',
      'M4 97L40 97L40 100L4 100L4 97Z',
      'M0 101L44 101L44 104L0 104L0 101Z',
    ],
    s: [],
  },
};
const FOOT = { 6: [69, 141], 7: [58, 132], 8: [22, 176], 9: [22, 104] };       // (where a part stands: x, y inside it)

// how the carving looks (his pick, Dec 1: Figma "About wall v4 - worn", 719:11133): every line, leaf, olive, tree and
// column is a filled shape cut by hand into the stone: outlines that wander a little, a few rounded chips, some leaves
// gone, lines whose width breathes, that thin out at their ends, break off now and then and stop behind the trees and
// columns. The cut is lit from the upper left like the Home wall's reliefs, the effect style "Wall v4 / Carved worn":
// fill = the cut's own colour, see-through so the stone runs on through it (over the wall it is #E4E1DC, dark #181614);
// wide, shade, light = shadows inside the cut [offset px, blur px, colour, strength]; rim = the light just outside its
// lower right edge. Then a soft wear over the whole drawing: some places stay crisp, some are worn almost flat.
// (px are the Figma frame's: they grow and shrink with the shapes; the light shade and wide are a little under the
// style's .34 and .07 because the browser draws its blur a touch tighter: measured equal to the Figma frame)
const TONES = {
  light: { fill: ['#9c8767', 0.1], wide: [2.5, 8, '#2a251f', 0.06], shade: [1, 2.4, '#2a251f', 0.28], light: [-1, 2.4, '#ffffff', 0.55], rim: [0.8, 1.6, '#ffffff', 0.35] },
  dark: { fill: ['#000000', 0.175], wide: [2.5, 8, '#000000', 0.14], shade: [1, 2.4, '#000000', 0.55], light: [-1, 2.4, '#ffffff', 0.12], rim: [0.8, 1.6, '#ffffff', 0.08] },
};

const n1 = (v) => String(+v.toFixed(1));
const dOf = (sub, close) => {
  let d = `M${n1(sub.s[0])} ${n1(sub.s[1])}`;
  for (const [a, b, c] of sub.g) d += `C${n1(a[0])} ${n1(a[1])} ${n1(b[0])} ${n1(b[1])} ${n1(c[0])} ${n1(c[1])}`;
  return d + (close ? 'Z' : '');
};
const ellipse = (c, rx, ry, rot) => {
  const k = 0.5522847, cs = Math.cos(rot), sn = Math.sin(rot);
  const R = (p) => [c[0] + cs * p[0] - sn * p[1], c[1] + sn * p[0] + cs * p[1]];
  return { s: R([rx, 0]), g: [[R([rx, k * ry]), R([k * rx, ry]), R([0, ry])], [R([-k * rx, ry]), R([-rx, k * ry]), R([-rx, 0])], [R([-rx, -k * ry]), R([-k * rx, -ry]), R([0, -ry])], [R([k * rx, -ry]), R([rx, -k * ry]), R([rx, 0])]] };
};

// the generator (the one that built the Figma frame; G = the size of the shapes on this page, 1 in the frame)
function makeWall(P) {
  let seed = P.seed >>> 0;
  const G = P.g;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const U = (a, b) => a + (b - a) * rnd();
  const cr = (pts) => {
    const Q = [pts[0], ...pts, pts[pts.length - 1]], g = [];
    for (let i = 1; i < Q.length - 2; i++) {
      const p0 = Q[i - 1], p1 = Q[i], p2 = Q[i + 1], p3 = Q[i + 2];
      g.push([[p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
    }
    return { s: pts[0], g };
  };
  const flat = (sub, n) => {
    const out = [sub.s]; let p0 = sub.s;
    for (const [c1, c2, p3] of sub.g) {
      for (let k = 1; k <= n; k++) {
        const t = k / n, u = 1 - t;
        out.push([u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1]]);
      }
      p0 = p3;
    }
    return out;
  };
  const along = (poly) => { const d = [0]; for (let i = 1; i < poly.length; i++) d.push(d[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1])); return d; };
  const at = (poly, d, s) => {
    s = Math.max(0, Math.min(d[d.length - 1], s));
    for (let i = 1; i < d.length; i++) if (d[i] >= s) {
      const a = poly[i - 1], b = poly[i], u = (s - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]);
      return [[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], Math.atan2(b[1] - a[1], b[0] - a[0])];
    }
    return [poly[poly.length - 1], 0];
  };
  const leaf = (base, ang, L, W, bend) => {
    const c = Math.cos(ang), s = Math.sin(ang);
    const Pt = (u, v) => { const x = u * L, y = v - L * bend * u * (1 - u) / 2; return [base[0] + c * x - s * y, base[1] + s * x + c * y]; };
    return dOf({ s: Pt(0, 0), g: [[Pt(0.25, -0.74 * W), Pt(0.7, -0.6 * W), Pt(1, 0)], [Pt(0.7, 0.6 * W), Pt(0.25, 0.74 * W), Pt(0, 0)]] }, true);
  };
  const twig = (B, start, ang, len, pairs, lf, curl, wr, tip) => {
    const pts = [];
    for (let i = 0; i < 5; i++) { const t = i / 4, a = ang + curl * t * 0.5; pts.push([start[0] + Math.cos(a) * len * t, start[1] + Math.sin(a) * len * t]); }
    const sub = cr(pts), poly = flat(sub, 8), d = along(poly), T = d[d.length - 1];
    B.twigs.push(dOf(sub, false));
    const f0 = U(0.12, 0.2), f1 = U(0.78, 0.9);
    for (let k = 0; k < pairs; k++) {
      const f = pairs > 1 ? k / (pairs - 1) : 0.5;
      const s = T * (f0 + (f1 - f0) * f) + U(-0.03, 0.03) * T;
      const size = lf * (1 - 0.32 * f) * U(0.86, 1.1);
      for (const side of [-1, 1]) {
        if (rnd() < 0.09) continue;
        const [p, a] = at(poly, d, s + side * U(0.2, 1.6) * lf * 0.08);
        B.leaves.push(leaf(p, a + side * U(0.62, 1.08), size * U(0.9, 1.08), size * wr * U(0.9, 1.12), -side * U(0.1, 0.5)));
      }
    }
    if (tip) { const [p, a] = at(poly, d, T); B.leaves.push(leaf(p, a + U(-0.18, 0.18), lf * U(0.7, 0.88), lf * 0.8 * wr, U(-0.2, 0.2))); }
    return { poly, d, T };
  };
  const branch = (start, ang, sc, sideSign) => {
    const B = { sw: Math.max(1, Math.min(2.25, 0.45 + 0.55 * sc)) * G, twigs: [], leaves: [], olives: [] };
    const k = sc * G;
    const len = 42 * k * U(0.8, 1.2), lf = 14 * k * U(0.88, 1.12), wr = U(0.3, 0.38);
    const pairs = Math.max(3, Math.min(8, Math.round(3.4 + 1.1 * sc + U(-1, 1))));
    const curl = -sideSign * U(0.15, 0.9) + U(-0.25, 0.25);
    const main = twig(B, start, ang, len, pairs, lf, curl, wr, true);
    if (sc > 1.7) {
      const n = rnd() < 0.55 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const [p, a] = at(main.poly, main.d, main.T * U(0.22, 0.55));
        const sd = i === 0 ? sideSign : -sideSign;
        twig(B, p, a + sd * U(0.55, 0.9), len * U(0.38, 0.55), Math.max(2, pairs - 3), lf * U(0.62, 0.78), -sd * U(0.2, 0.7), wr, true);
      }
    }
    const no = rnd() < 0.45 ? 0 : (rnd() < 0.6 ? 1 : 2);
    for (let j = 0; j < no; j++) {
      const [p, a] = at(main.poly, main.d, main.T * U(0.2, 0.6)), sd = rnd() < 0.5 ? -1 : 1;
      const q = [p[0] + Math.cos(a + sd * 1.5) * 4.2 * k, p[1] + Math.sin(a + sd * 1.5) * 4.2 * k];
      B.twigs.push(`M${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`);
      B.olives.push(dOf(ellipse([q[0] + Math.cos(a + sd * 1.5) * 1.7 * k, q[1] + Math.sin(a + sd * 1.5) * 1.7 * k], 2.1 * k, 1.65 * k, a + sd * 1.5), true));
    }
    return B;
  };
  const out = { stems: [], seconds: [], branches: [] };
  for (const S of P.stems) {
    const sub = cr(S.pts), poly = flat(sub, 16), d = along(poly), T = d[d.length - 1];
    out.stems.push(dOf(sub, false));
    if (S.dbl) {
      const q = [];
      for (let i = 0; i <= 14; i++) {
        const f = S.dbl[1] + (S.dbl[2] - S.dbl[1]) * i / 14, [p, a] = at(poly, d, T * f), w = S.dbl[0] * G * Math.pow(Math.sin(Math.PI * i / 14), 0.6);
        q.push([p[0] - Math.sin(a) * w, p[1] + Math.cos(a) * w]);
      }
      out.seconds.push(dOf(cr(q), false));
    }
    for (const [f0, f1, n, s0, s1] of S.clusters) {
      let side = rnd() < 0.5 ? -1 : 1;
      const fs = [];
      for (let i = 0; i < n; i++) fs.push(f0 + (f1 - f0) * (i + U(0.1, 0.9)) / n);
      for (const f of fs) {
        const mid = 1 - Math.abs((f - f0) / Math.max(1e-6, f1 - f0) - 0.5) * 2;
        const sc = s0 + (s1 - s0) * Math.min(1, Math.max(0, 0.25 + 0.75 * mid) * U(0.55, 1.15));
        let [p, a] = at(poly, d, T * f);
        if (S.dir < 0) a += Math.PI;
        if (rnd() < 0.22) side = -side;
        out.branches.push(branch(p, a - side * U(0.6, 1.05), sc, -side));
        side = -side;
      }
    }
  }
  return out;
}

// ---- the hand carving (the generator that built the Figma v4 frame, same seeds) ----
const STEP = 0.9;                        // px between the points of an outline
// a curve or line path (M L C Z, absolute) -> lists of points, optionally moved by a 2x3 matrix [a, b, tx, c, d, ty]
const bez = (out, p0, a, b, c) => {
  const L = (Math.hypot(a[0] - p0[0], a[1] - p0[1]) + Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(c[0] - p0[0], c[1] - p0[1])) / 2;
  const n = Math.max(2, Math.ceil(L / STEP));
  for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; out.push([u * u * u * p0[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * c[0], u * u * u * p0[1] + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * c[1]]); }
};
const parse = (d, m) => {
  const tk = d.match(/[MLCZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [], subs = [];
  let i = 0, cmd = '', cur = [0, 0], st = [0, 0], sp = null;
  const P = () => { const x = +tk[i++], y = +tk[i++]; return m ? [m[0] * x + m[1] * y + m[2], m[3] * x + m[4] * y + m[5]] : [x, y]; };
  while (i < tk.length) {
    if (/^[A-Za-z]$/.test(tk[i])) cmd = tk[i++].toUpperCase();
    if (cmd === 'M') { cur = P(); st = cur; sp = { pts: [cur], closed: false }; subs.push(sp); cmd = 'L'; }
    else if (cmd === 'L') { cur = P(); sp.pts.push(cur); }
    else if (cmd === 'C') { const a = P(), b = P(), c = P(); bez(sp.pts, cur, a, b, c); cur = c; }
    else if (cmd === 'Z') { if (sp) sp.closed = true; cur = st; cmd = ''; }
    else i++;
  }
  return subs;
};
const resample = (pts, closed) => {
  const P = closed ? [...pts, pts[0]] : pts, out = [P[0]]; let acc = 0;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue;
    let pos = STEP - acc; while (pos <= L) { out.push([a[0] + (b[0] - a[0]) * pos / L, a[1] + (b[1] - a[1]) * pos / L]); pos += STEP; }
    acc = L - (pos - STEP);
  }
  if (!closed) out.push(P[P.length - 1]);
  else if (out.length > 3 && Math.hypot(out[out.length - 1][0] - out[0][0], out[out.length - 1][1] - out[0][1]) < STEP * 0.6) out.pop();
  return out;
};
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return a / 2; };
const orient = (p) => (area(p) < 0 ? p.slice().reverse() : p);
const hsh = (i, s) => { let x = (Math.imul(i, 374761393) + Math.imul(s, 668265263)) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
const vn = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return (hsh(i, s) * (1 - u) + hsh(i + 1, s) * u) * 2 - 1; };
const fbm = (t, s) => vn(t, s) * 0.75 + vn(t * 2.1, s + 17) * 0.25;
// fewer points where an outline runs straight (none moves more than 0.08 px: nothing changes on screen)
const simplify = (p, eps) => {
  const n = p.length; if (n < 8) return p;
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop(), A = p[a], B = p[b], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1e-9;
    let far = -1, fd = eps;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - A[0]) * dy - (p[i][1] - A[1]) * dx) / L; if (d > fd) { fd = d; far = i; } }
    if (far > 0) { keep[far] = 1; stack.push([a, far], [far, b]); }
  }
  return p.filter((q, i) => keep[i]);
};
// a polygon -> its points as path data, relative steps of 0.1 px (short, and no drift)
const t10 = (v) => { const s = String(v / 10); return s.startsWith('0.') ? s.slice(1) : s.startsWith('-0.') ? '-' + s.slice(2) : s; };
const polyD = (p) => {
  let x = Math.round(p[0][0] * 10), y = Math.round(p[0][1] * 10), d = `M${t10(x)} ${t10(y)}l`;
  for (let i = 1; i < p.length; i++) {
    const X = Math.round(p[i][0] * 10), Y = Math.round(p[i][1] * 10); if (X === x && Y === y) continue;
    d += `${t10(X - x)} ${t10(Y - y)} `; x = X; y = Y;
  }
  return d.trimEnd() + 'z';
};
// the parts as filled shapes and lines, in page px: [kind 'f' | 's', path, matrix, line width]
const mul = (A, B) => [A[0] * B[0] + A[1] * B[3], A[0] * B[1] + A[1] * B[4], A[0] * B[2] + A[1] * B[5] + A[2], A[3] * B[0] + A[4] * B[3], A[3] * B[1] + A[4] * B[4], A[3] * B[2] + A[4] * B[5] + A[5]];
const partItems = (ci, m, out) => {
  const c = PARTS[ci], det = Math.sqrt(Math.abs(m[0] * m[4] - m[1] * m[3]));
  for (const d of c.s) out.push(['s', d, m, det]);
  for (const d of c.f) out.push(['f', d, m, det]);
  for (const [k, a, b, tx, cc, dd, ty] of c.n || []) partItems(k, mul(m, [a, b, tx, cc, dd, ty]), out);
  return out;
};
// (the order the Figma frame visited them in: a tree's own shapes, then each little branch, its line first)
const motifItems = (ci, m) => {
  const c = PARTS[ci], out = [];
  for (const d of c.f) out.push(['f', d, m, 1]);
  for (const [k, a, b, tx, cc, dd, ty] of c.n || []) partItems(k, mul(m, [a, b, tx, cc, dd, ty]), out);
  return out;
};
// where lines stop: the trunks and the columns (part px: x, y, w, h)
const OCC = { 6: [60.6, 83.1, 15.8, 59], 7: [51.1, 79.6, 19.9, 52.9], 8: [0, 0, 44, 176], 9: [0, 0, 44, 104] };

// the blurred spots of the wear: a radial gradient with the profile of a blurred ellipse (centre a little dimmer when
// the blur is wide for its size)
const erf = (x) => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); };
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));

function carve(W, ovals, motifs, k) {
  let s2 = 7771, sid = 100;
  const rnd = () => (s2 = (s2 * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const U = (a, b) => a + (b - a) * rnd();
  // the wear: 26 places cut deep, 24 worn almost flat, at the two sides (frame px, placed on the page by the caller)
  const blobs = [];
  for (let n = 0; n < 50; n++) {
    const white = n < 26, side = rnd() < 0.5, w = white ? U(120, 360) : U(70, 240), h = w * U(0.6, 1.2);
    const x = (side ? U(-120, 420) : U(1000, 1540)) - w / 2, y = U(-50, 2750) - h / 2, rot = U(-40, 40);
    const op = white ? U(0.5, 0.9) : U(0.6, 0.95), blur = white ? U(50, 90) : U(36, 70);
    blobs.push({ white, x, y, w, h, rot, op, blur });
  }
  const occ = motifs.map(([ci, m]) => {
    const [ox, oy, ow, oh] = OCC[ci], pad = 1.5, P = (u, v) => [m[0] * u + m[1] * v + m[2], m[3] * u + m[4] * v + m[5]];
    return [P(ox - pad, oy - pad), P(ox + ow + pad, oy - pad), P(ox + ow + pad, oy + oh + pad), P(ox - pad, oy + oh + pad)];
  });
  const inQuad = (q, P) => {
    let sg = 0;
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], t = (b[0] - a[0]) * (P[1] - a[1]) - (b[1] - a[1]) * (P[0] - a[0]) > 0 ? 1 : -1; if (sg === 0) sg = t; else if (t !== sg) return false; }
    return true;
  };
  const hidden = (P) => occ.some((q) => inQuad(q, P));
  // worn stone edge: a slow wander (no fine ripple) + a few rounded chips
  const roughen = (p) => {
    const n = p.length; if (n < 6) return p;
    const A = area(p), o = A > 0 ? 1 : -1, sa = Math.sqrt(Math.abs(A)), seed = ++sid * 7, per = n * STEP;
    const amp = Math.min(0.4 * k, Math.max(0.1 * k, 0.04 * sa));
    const nch = Math.floor(U(0, 1) + Math.min(0.5, 0.15 + Math.abs(A) / (900 * k * k)) + Math.abs(A) / (1500 * k * k));
    const ch = []; for (let j = 0; j < nch; j++) ch.push([U(0, per), U(0.6, 1.5) * Math.max(0.35 * k, amp * 2.2), U(1.6, 3.6) * k]);
    return p.map((q, i) => {
      const a = p[(i - 1 + n) % n], b = p[(i + 1) % n]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const s = i * STEP; let d = amp * fbm(s / (7 * k), seed);
      for (const [c, D, w] of ch) { let ds = Math.abs(s - c); ds = Math.min(ds, per - ds); d -= D * Math.exp(-(ds / w) * (ds / w)); }
      return [q[0] + ty * o * d, q[1] - tx * o * d];
    });
  };
  // an open line -> filled ribbons: the width breathes, the ends thin out, the line breaks off now and then
  const ribbons = (subs, w0, opt) => {
    const polys = [];
    for (const sp of subs) {
      const p = resample(sp.pts, false), n = p.length, L = n * STEP, seed = ++sid * 11;
      const gaps = [];
      if (opt.gaps) { const g = Math.round(L / (450 * k) * U(0.6, 1.4)); for (let j = 0; j < g; j++) { const a = U(0.08, 0.92) * L; gaps.push([a, a + U(6, 18) * k]); } }
      const runs = []; let run = [];
      for (let i = 0; i < n; i++) {
        const s = i * STEP, off = hidden(p[i]) || gaps.some(([a, b]) => s >= a && s <= b);
        if (off) { if (run.length > 2) runs.push(run); run = []; } else run.push(i);
      }
      if (run.length > 2) runs.push(run);
      for (const r of runs) {
        const Lp = [], Rp = [], m = r.length;
        for (let j = 0; j < m; j++) {
          const i = r[j], s = i * STEP, e = Math.min(j, m - 1 - j) * STEP;
          const w = w0 * (0.84 + 0.28 * fbm(s / (24 * k), seed)) * (opt.taper ? 1 - opt.taper * s / L : 1) * Math.min(1, 0.25 + e / (3.5 * k)) / 2;
          const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
          const wl = w * (1 + 0.1 * fbm(s / (8 * k), seed + 3)), wr = w * (1 + 0.1 * fbm(s / (8 * k), seed + 5));
          Lp.push([p[i][0] - ty * wl, p[i][1] + tx * wl]); Rp.push([p[i][0] + ty * wr, p[i][1] - tx * wr]);
        }
        polys.push(orient(Lp.concat(Rp.reverse())));
      }
    }
    return polys;
  };
  const shapes = (d, drop) => { const out = []; for (const sp of parse(d)) { if (rnd() < drop) continue; out.push(orient(roughen(resample(sp.pts, true)))); } return out; };
  const polys = [];
  const add = (list) => { for (const p of list) polys.push(p); };
  add(ribbons(parse(W.stems.join('')), 2 * W.g, { gaps: true }));
  add(ribbons(parse(W.seconds.join('')), 1.25 * W.g, { gaps: true }));
  add(ribbons(parse(ovals.join('')), 1.5 * W.g, { gaps: true }));
  for (const B of W.branches) {
    add(ribbons(parse(B.twigs.join('')), B.sw, { taper: 0.45 }));
    add(shapes(B.leaves.join(''), 0.08));
    if (B.olives.length) add(shapes(B.olives.join(''), 0.1));
  }
  for (const [ci, m] of motifs) {
    for (const [kind, d, mm, det] of motifItems(ci, m)) {
      if (kind === 's') { add(ribbons(parse(d, mm), det, { taper: 0.4 })); continue; }
      for (const sp of parse(d, mm)) {
        const p = resample(sp.pts, true);
        if (Math.abs(area(p)) < 60 * k * k && ci <= 7 && rnd() < 0.07) continue;
        polys.push(orient(roughen(p)));
      }
    }
  }
  return { d: polys.map((p) => polyD(simplify(p, 0.08))).join(''), blobs };
}

const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs, kids) => {
  const e = document.createElementNS(NS, name);
  for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
  for (const c of kids || []) e.appendChild(c);
  return e;
};

// wallGeo(width, tops) -> the drawing worked out as plain data (no page needed, so it can run in a worker:
// about-wall-worker.js): the carving's outline (one path) and the wear's soft spots, for this page's width and sections.
const Q = 8;                                             // the wear is painted at 1/8 size
export function wallGeo(width, tops) {
  const height = tops[3], sx = width / FRAME_W;
  const G = SIZE * Math.sqrt(sx * (tops[3] - tops[0]) / (3 * FRAME_H)), k = G / SIZE;
  const sy = (s) => (tops[s + 1] - tops[s]) / FRAME_H;
  const sec = (y) => Math.min(2, Math.max(0, Math.floor(y / FRAME_H)));
  const pt = ([x, y]) => { const s = sec(y); return [x * sx, tops[s] + (y - s * FRAME_H) * sy(s)]; };
  const W = makeWall({ seed: LAYOUT.seed, g: G, stems: LAYOUT.stems.map((S) => ({ ...S, pts: S.pts.map(pt) })) });
  W.g = G;
  const ovals = LAYOUT.ovals.map(([cx, cy, rx, ry, rot]) => { const e = ellipse([cx, cy], rx, ry, rot * Math.PI / 180); return dOf({ s: pt(e.s), g: e.g.map((c) => c.map(pt)) }, true); });
  const motifs = LAYOUT.motifs.map(([ci, x, y, deg, size]) => {
    const [fx, fy] = FOOT[ci], [X, Y] = pt([x, y]), r = deg * Math.PI / 180, c = Math.cos(r) * size * G, s = Math.sin(r) * size * G;
    return [ci, [c, -s, X - (c * fx - s * fy), s, c, Y - (s * fx + c * fy)]];
  });
  const C = carve(W, ovals, motifs, k);
  // each soft spot of the wear: where, turned, how long, and its blurred-ellipse profile as gradient stops
  const wear = C.blobs.map((b) => {
    const r = -b.rot * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
    const [cx, cy] = pt([b.x + cs * b.w / 2 - sn * b.h / 2, b.y + sn * b.w / 2 + cs * b.h / 2]);
    const R = b.w / 2, sd = b.blur / 2, out = R + 2.6 * sd, peak = 1 - Math.exp(-R * R / (2 * sd * sd)), top = Phi(R / sd);
    const v = b.white ? 255 : 71;
    const stops = [0, 0.2, 0.4, 0.55, 0.7, 0.85, 1].map((t) => [t, `rgba(${v},${v},${v},${(b.op * peak * Phi((R - t * out) / sd) / top).toFixed(3)})`]);
    return { x: cx / Q, y: cy / Q, rot: r, sy: b.h / b.w, r: out * k / Q, stops };
  });
  return { width, height, k, d: C.d, wear };
}

// wearUrl(geo) -> the wear painted small on a canvas, as a picture url for the svg's CSS mask (one for both tones)
export function wearUrl(geo) {
  const cv = document.createElement('canvas'), mw = Math.ceil(geo.width / Q), mh = Math.ceil(geo.height / Q);
  cv.width = mw; cv.height = mh;
  const g = cv.getContext('2d');
  g.fillStyle = '#ccc'; g.fillRect(0, 0, mw, mh);
  for (const b of geo.wear) {
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, b.r);
    for (const [t, c] of b.stops) grad.addColorStop(t, c);
    g.save(); g.translate(b.x, b.y); g.rotate(b.rot); g.scale(1, b.sy);
    g.fillStyle = grad; g.beginPath(); g.arc(0, 0, b.r, 0, 2 * Math.PI); g.fill(); g.restore();
  }
  const im = g.getImageData(0, 0, mw, mh), px4 = im.data;
  for (let i = 0; i < px4.length; i += 4) { px4[i + 3] = px4[i]; px4[i] = px4[i + 1] = px4[i + 2] = 0; }
  g.putImageData(im, 0, 0);
  return `url(${cv.toDataURL('image/png')})`;
}

// wallSvgFrom(geo, tone, wear) -> the svg element for one tone ('light' | 'dark'), from wallGeo() and wearUrl()
let uid = 0;
export function wallSvgFrom(geo, tone, wear) {
  const T = TONES[tone], id = `aw${++uid}`, { width, height, k } = geo;
  // the carving: one filter over the whole drawing (crossing shapes are cut as one), the Figma effect style in SVG.
  // Two blurs only (it is drawn again for every new piece of the page while scrolling): the shade, the light and the
  // rim share the fine one, moved each its own way
  const px = (v) => +(v * k).toFixed(2);
  const flood = ([col, a], mask, name) => [el('feFlood', { 'flood-color': col, 'flood-opacity': a }), el('feComposite', { in2: mask, operator: 'in', result: name })];
  const inner = ([o, , col, a], blur, name) => [
    el('feOffset', { in: blur, dx: px(o), dy: px(o), result: `${name}b` }),
    el('feComposite', { in: 'SourceAlpha', in2: `${name}b`, operator: 'arithmetic', k1: -1, k2: 1, k3: 0, k4: 0, result: `${name}m` }), ...flood([col, a], `${name}m`, name)];
  const [ro, , rc, ra] = T.rim;
  const filter = el('filter', { id: `${id}f`, filterUnits: 'userSpaceOnUse', x: 0, y: 0, width, height, 'color-interpolation-filters': 'sRGB' }, [
    el('feGaussianBlur', { in: 'SourceAlpha', stdDeviation: px(T.shade[1] / 2), result: 'fine' }),
    el('feGaussianBlur', { in: 'SourceAlpha', stdDeviation: px(T.wide[1] / 2), result: 'broad' }),
    el('feOffset', { in: 'fine', dx: px(ro), dy: px(ro) }), el('feComposite', { in2: 'SourceAlpha', operator: 'out', result: 'rimm' }), ...flood([rc, ra], 'rimm', 'rim'),
    ...flood(T.fill, 'SourceAlpha', 'fill'), ...inner(T.wide, 'broad', 'wide'), ...inner(T.shade, 'fine', 'shade'), ...inner(T.light, 'fine', 'light'),
    el('feMerge', {}, ['rim', 'fill', 'wide', 'shade', 'light'].map((n) => el('feMergeNode', { in: n }))),
  ]);
  // the wear: a soft mask over the drawing (light = cut deep, grey = the usual, dark = worn almost flat), painted small
  // on a canvas and laid over the whole drawing by the compositor (cheap while scrolling)
  const svg = el('svg', { width, height, viewBox: `0 0 ${width} ${height}` }, [el('defs', {}, [filter]),
    el('g', { filter: `url(#${id}f)` }, [el('path', { d: geo.d, fill: '#000' })])]);
  for (const [key, v] of [['mask-image', wear], ['-webkit-mask-image', wear], ['mask-size', '100% 100%'], ['-webkit-mask-size', '100% 100%'], ['mask-repeat', 'no-repeat'], ['-webkit-mask-repeat', 'no-repeat']]) svg.style.setProperty(key, v);
  return svg;
}

// all in one go, on the page's own thread
export function wallSvg(width, tops, tone) {
  const geo = wallGeo(width, tops);
  return wallSvgFrom(geo, tone, wearUrl(geo));
}
