const PALETTE = {
  '.': null,
  R: '#F05252', // Crimson Bug
  K: '#7F1D1D', // Dark Crimson
  Y: '#FCD34D', // Warning Yellow
  A: '#B45309', // Amber Outline
  M: '#68F2A5', // Mint Active
  G: '#14532D', // Deep Green
  C: '#76E4F7', // Cyan Accent
  B: '#171C28', // Dark Panel
  V: '#0D111A', // Void Ink
  W: '#F3F6FA'  // Crisp White
};

const MATRICES = {
  // Threats to slice (+10)
  bug: {
    scale: 3,
    rows: [
      '...R........R...',
      '....R......R....',
      '.....RRRRRR.....',
      '....RRRRRRRR....',
      '..RRKKRRRRKKRR..',
      '.RRKWWKKKKWWKRR.',
      '.RRRRRRRRRRRRRR.',
      'RRRRKRRRRRRKRRRR',
      'RR.RRKRRRRKRR.RR',
      'RR.RRRRRRRRRR.RR',
      '...RRRRKKRRRR...',
      '..RR.RRRRRR.RR..',
      '.RR..RR..RR..RR.',
      '.....R....R.....',
      '....R......R....',
      '................'
    ]
  },
  warning: {
    scale: 3,
    rows: [
      '.......YY.......',
      '......YAAY......',
      '.....YAYYAY.....',
      '.....YA..AY.....',
      '....YAYVVYAY....',
      '....YAYVVYAY....',
      '...YAYYVVYYAY...',
      '...YAYYVVYYAY...',
      '..YAYYYVVYYYAY..',
      '..YAYYYYYYYYAY..',
      '.YAYYYYVVYYYYAY.',
      '.YAYYYYVVYYYYAY.',
      'YAYYYYYYYYYYYYAY',
      'YYYYYYYYYYYYYYYY',
      '.AAAAAAAAAAAAAA.',
      '................'
    ]
  },
  zap: {
    scale: 3,
    rows: [
      '.......YYYYYY...',
      '......YYYYYY....',
      '.....YYYYYY.....',
      '....YYYYYY......',
      '...YYYYYYC......',
      '..YYYYYYYYYY....',
      '.YYYYYYYYYYYY...',
      '....CCCYYYYY....',
      '......YYYYY.....',
      '.....YYYYY......',
      '....YYYYY.......',
      '...YYYYR........',
      '..YYYY..........',
      '.YYY............',
      '.Y..............',
      '................'
    ]
  },

  // Healthy files to AVOID (-1 heart if sliced)
  python: {
    scale: 3,
    rows: [
      '.....MMMMMM.....',
      '....MMMMMMMM....',
      '....MWMMMMMM....',
      '....MMMMMMMM....',
      '.MMMMMMMMMMM....',
      'MMMMMMMMMMMM....',
      'MMMMMMMMCCCCCCCC',
      'MMMM....CCCCCCCC',
      'MMMM....CCCCCCCC',
      'MMMMMMMMCCCCCCCC',
      '....CCCCCCCCCCCC',
      '....CCCCCCCCCCCC',
      '....CCCCCCCC....',
      '....CCCCCCWC....',
      '.....CCCCCC.....',
      '................'
    ]
  },
  php: {
    scale: 2,
    rows: [
      '..CCCCCCCCCCCCCCCCCCCC..',
      '.CCCCCCCCCCCCCCCCCCCCCC.',
      'CCBBBBBBBBBBBBBBBBBBBBCC',
      'CCBBBBBBBBBBBBBBBBBBBBCC',
      'CCBBWWWBBBWBBBWBBWWWBBCC',
      'CCBBWBBWBBWBBBWBBWBBWBCC',
      'CCBBWWWBBBWWWWwBBWWWBBCC',
      'CCBBWBBBBBWBBBWBBWBBBBCC',
      'CCBBWBBBBBWBBBWBBWBBBBCC',
      'CCBBBBBBBBBBBBBBBBBBBBCC',
      'CCBBBBBBBBBBBBBBBBBBBBCC',
      '.CCCCCCCCCCCCCCCCCCCCCC.',
      '..CCCCCCCCCCCCCCCCCCCC..',
      '........................'
    ]
  },
  codeTag: {
    scale: 2,
    rows: [
      '..MMMMMMMMMMMMMMMMMMMM..',
      '.MMMMMMMMMMMMMMMMMMMMMM.',
      'MMBBBBBBBBBBBBBBBBBBBBMM',
      'MMBBBBBBBBBBBBBBBBBBBBMM',
      'MMBBBWBBBBBBBCBBBBWBBBMM',
      'MMBBWBBBBBBBCBBBBBBWBBMM',
      'MMBWBBBBBBBCBBBBBBBBWBMM',
      'MMBBWBBBBBCBBBBBBBBWBBMM',
      'MMBBBWBBBCBBBBBBBBWBBBMM',
      'MMBBBBBBBBBBBBBBBBBBBBMM',
      'MMBBBBBBBBBBBBBBBBBBBBMM',
      '.MMMMMMMMMMMMMMMMMMMMMM.',
      '..MMMMMMMMMMMMMMMMMMMM..',
      '........................'
    ]
  },
  django: {
    scale: 3,
    rows: [
      '..GGGGGGGGGGGG..',
      '.GMMMMMMMMMMMMG.',
      '.GMGGGGGGGGGGMG.',
      'GGMGGGGGGGGGGMGG',
      'GGMGGGWGWWGGGMGG',
      'GGMGGGWGWWGGGMGG',
      'GGMGGWWGGGGWGMGG',
      'GGMGGWGGGGGWGMGG',
      'GGMGGWWGGWWGGMGG',
      'GGMGGGGGGGGGGMGG',
      'GGMGGGGGGGGGGMGG',
      '.GMGGGGGGGGGGMG.',
      '.GMMMMMMMMMMMMG.',
      '..GGGGGGGGGGGG..',
      '................',
      '................'
    ]
  }
};

export function createSpriteSheet() {
  const sheet = {};
  for (const [name, spec] of Object.entries(MATRICES)) {
    const { scale, rows } = spec;
    const h = rows.length;
    const w = rows[0].length;
    const canvas = document.createElement('canvas');
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x].toUpperCase();
        const hex = PALETTE[ch];
        if (!hex) continue;
        ctx.fillStyle = hex;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    sheet[name] = canvas;
  }
  return sheet;
}
