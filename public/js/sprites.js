const PALETTE = {
  '.': null,
  C: '#2EE6D6', // Cyan
  B: '#161E2E', // Dark Chassis
  S: '#2E3D59', // Steel
  W: '#EBF1F8', // White highlight
  G: '#34D399', // Emerald / Healthy
  D: '#0F766E', // Deep Teal
  R: '#FF4D6D', // Crimson Threat
  K: '#7F1D1D', // Dark Red
  A: '#FFB020', // Amber / Gold
  P: '#C084FC', // Purple Zero-Day
  M: '#92400E', // Coffee Brown
  T: '#FDE68A'  // Cream / Steam
};

const MATRICES = {
  turret: [
    '.......CC.......',
    '......CCCC......',
    '......CWWC......',
    '.....CCBBCC.....',
    '....CCBBBBCC....',
    '...SSBBBBBBSS...',
    '..SSSBBBBBBSSS..',
    '..SSGBBBBBBGSS..',
    '.SSSWBBBBBBWSSS.',
    '.SSSBBCCCCBBSSS.',
    '.SSSBBBBBBBBSSS.',
    '.CCSSBBBBBBSSCC.',
    '.CCSSSSSSSSSSCC.',
    '..CCCCCCCCCCCC..',
    '...SS......SS...',
    '..SSS......SSS..'
  ],
  sqli: [
    '....R......R....',
    '.....R....R.....',
    '...RRRRRRRRRR...',
    '..RRKKRRRRKKRR..',
    '.RRKWWKKKKWWKRR.',
    '.RRRRRRRRRRRRRR.',
    'RRRRKRRRRRRKRRRR',
    'RR.RRRRRRRRRR.RR',
    'RR.RRKRRRRKRR.RR',
    '....RRRRRRRR....',
    '...RR.RRRR.RR...',
    '..RR..RRRR..RR..',
    '.RR...R..R...RR.',
    '......R..R......',
    '.....R....R.....',
    '................'
  ],
  ddos: [
    '.....RRRRRR.....',
    '...RRRRRRRRRR...',
    '..RRRKKKKKKRRR..',
    '.RRKAAAAAAAAKRR.',
    '.RRKAWAWWAAWKRR.',
    'RRRRKAAAAAAKRRRR',
    'RRRRKKKKKKKKRRRR',
    '.RRRRRRRRRRRRRR.',
    '..RRR.RRRR.RRR..',
    '.RRR..RRRR..RRR.',
    'RRR...RRRR...RRR',
    'RR....R..R....RR',
    '......R..R......',
    '.....RR..RR.....',
    '................',
    '................'
  ],
  zeroday: [
    '....PPPPPPPP....',
    '..PPPPPPPPPPPP..',
    '.PPPPWWWWWWPPPP.',
    '.PPPWRRRRRRWPPP.',
    'PPPPRRKKKKRRPPPP',
    'PPPPRKWWWWKRPPPP',
    'PPPPPPPPPPPPPPPP',
    '.PPPPPPKKPPPPPP.',
    '.PPPPPKKKKPPPPP.',
    '..PPPPPPPPPPPP..',
    '...PP.PPPP.PP...',
    '...PP.PPPP.PP...',
    '....P..PP..P....',
    '................',
    '................',
    '................'
  ],
  boss: [
    '...AA......AA...',
    '..AAAA....AAAA..',
    '.RRRRRRRRRRRRRR.',
    'RRRRKWWWWWWKRRRR',
    'RRRKAAWWWWAAKRRR',
    'RRKAAAKKKKAAAKRR',
    'RRRRRRRRRRRRRRRR',
    'RRKKRRRRRRRRKKRR',
    'RRKWRRRRRRRRWKRR',
    'RRRRRRRRRRRRRRRR',
    '.RRRRKKRRKKRRRR.',
    '.RRR.RRRRRR.RRR.',
    'RRR..RR..RR..RRR',
    'RR...RR..RR...RR',
    '.....A....A.....',
    '................'
  ],
  ok200: [
    '..GGGGGGGGGGGG..',
    '.GGGGGGGGGGGGGG.',
    '.GGDDDDDDDDDDGG.',
    'GGDDGGGGGGGGDDGG',
    'GGDGGGGWWGGGGDGG',
    'GGDGGGWWWWGGGDGG',
    'GGDGGWWGGWWGGDGG',
    'GGDGGWGGGGWGGDGG',
    'GGDGGGGWWGGGGDGG',
    'GGDGGGGGGGGGGDGG',
    'GGDDGGGGGGGGDDGG',
    '.GGDDDDDDDDDDGG.',
    '.GGGGGGGGGGGGGG.',
    '..GGGGGGGGGGGG..',
    '................',
    '................'
  ],
  prMerged: [
    '..CCCCCCCCCCCC..',
    '.CCGGGGGGGGGGCC.',
    '.CGDDDDDDDDDDGC.',
    'CGDDGGWWWWGGDDGC',
    'CGDGGWWGGWWGGDGC',
    'CGDGGWGGGGWGGDGC',
    'CGDGGGGWWGGGGDGC',
    'CGDGGGGWWGGGGDGC',
    'CGDGGWWGGWWGGDGC',
    'CGDGGGGWWGGGGDGC',
    'CGDDGGGGGGGGDDGC',
    '.CGDDDDDDDDDDGC.',
    '.CCGGGGGGGGGGCC.',
    '..CCCCCCCCCCCC..',
    '................',
    '................'
  ],
  coffee: [
    '.....T....T.....',
    '....T......T....',
    '.....T....T.....',
    '................',
    '..WWWWWWWWWW....',
    '.WWWWWWWWWWWWWW.',
    '.WWMMMMMMMMWW.WW',
    '.WWMMMMMMMMWW.WW',
    '.WWMMMMMMMMWWWW.',
    '.WWMMMMMMMMWW...',
    '.WWWWWWWWWWWW...',
    '..WWWWWWWWWW....',
    '..AAAAAAAAAA....',
    '................',
    '................',
    '................'
  ]
};

export function createSpriteSheet() {
  const sheet = {};
  for (const [name, rows] of Object.entries(MATRICES)) {
    const scale = name === 'boss' ? 4 : 2;
    const size = 16 * scale;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const hex = PALETTE[row[x]];
        if (!hex) continue;
        ctx.fillStyle = hex;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    sheet[name] = canvas;
  }
  return sheet;
}
