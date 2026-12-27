// ⚠ 自动生成,请勿手改 —— 源文件是同目录下的 level*.json
// 重新生成: node scripts/build-levels.mjs
// 不要改回 JSON 模块导入(with { type: 'json' }),老版本安卓 WebView 不支持会导致白屏。
export const LEVEL_DATA = [
  {
    "levelId": 1,
    "title": "反射初体验",
    "chapter": 1,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 1
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 5,
        "requiredColor": 1
      }
    ],
    "walls": [
      {
        "x": 5,
        "y": 3
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 2
      }
    ],
    "starParts": 2,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 3,
        "y": 3,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 5,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 2,
    "title": "两面镜子",
    "chapter": 1,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 1,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 7,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 2
      }
    ],
    "starParts": 2,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 3,
        "y": 3,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 1,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 3,
    "title": "一分二",
    "chapter": 1,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 3,
        "requiredColor": 4
      },
      {
        "x": 5,
        "y": 6,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 6,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 1,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 5,
        "y": 3,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 4,
    "title": "色彩魔法",
    "chapter": 1,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "x": 1,
        "y": 5,
        "angle": 0,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "requiredColor": 5
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 7,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 2
      }
    ],
    "starParts": 2,
    "newColorMoment": [
      5
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 5,
    "title": "黄与青",
    "chapter": 2,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 2
      },
      {
        "x": 1,
        "y": 4,
        "angle": 0,
        "color": 2
      },
      {
        "x": 1,
        "y": 6,
        "angle": 0,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 2,
        "requiredColor": 3
      },
      {
        "x": 8,
        "y": 5,
        "requiredColor": 6
      }
    ],
    "walls": [
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 6,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      3,
      6
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 8,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 3,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 4,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 6,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 6,
    "title": "颜色刚刚好",
    "chapter": 2,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 6,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 7,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 5,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 5,
        "y": 5,
        "angle": 90,
        "color": 4
      }
    ]
  },
  {
    "levelId": 7,
    "title": "白光滤色",
    "chapter": 2,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 6,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 6,
        "y": 5
      },
      {
        "x": 6,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 5,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 5,
        "y": 5,
        "angle": 90,
        "color": 2
      }
    ]
  },
  {
    "levelId": 8,
    "title": "逆向推理",
    "chapter": 2,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 3,
        "requiredColor": 3
      },
      {
        "x": 6,
        "y": 6,
        "requiredColor": 5
      },
      {
        "x": 4,
        "y": 6,
        "requiredColor": 6
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 7,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 3
      },
      {
        "type": "filter",
        "count": 1,
        "color": 5
      },
      {
        "type": "filter",
        "count": 1,
        "color": 6
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      3,
      5,
      6
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 4,
        "y": 3,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 3,
        "angle": 0,
        "color": 3
      },
      {
        "type": "filter",
        "x": 6,
        "y": 4,
        "angle": 90,
        "color": 5
      },
      {
        "type": "filter",
        "x": 4,
        "y": 4,
        "angle": 90,
        "color": 6
      }
    ]
  },
  {
    "levelId": 9,
    "title": "长途跋涉",
    "chapter": 3,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 6,
        "angle": 0,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 6,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 6,
        "y": 3
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 1,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 2,
        "y": 6,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 3,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 3,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 10,
    "title": "三色归一",
    "chapter": 3,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 2
      },
      {
        "x": 1,
        "y": 5,
        "angle": 0,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 7,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 2
      }
    ],
    "starParts": 2,
    "newColorMoment": [
      7
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 11,
    "title": "元件限额",
    "chapter": 3,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 0,
        "angle": 0,
        "color": 1
      },
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "requiredColor": 5
      },
      {
        "x": 7,
        "y": 5,
        "requiredColor": 5
      },
      {
        "x": 5,
        "y": 6,
        "requiredColor": 1
      },
      {
        "x": 9,
        "y": 0,
        "requiredColor": 1
      },
      {
        "x": 2,
        "y": 6,
        "requiredColor": 4
      },
      {
        "x": 9,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 1,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 6
      }
    ],
    "starParts": 6,
    "newColorMoment": [
      5
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 5,
        "y": 0,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 0,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 7,
        "y": 0,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 3,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 4,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 5,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 12,
    "title": "星空高塔",
    "chapter": 3,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 0,
        "angle": 0,
        "color": 1
      },
      {
        "x": 1,
        "y": 3,
        "angle": 0,
        "color": 7
      },
      {
        "x": 1,
        "y": 5,
        "angle": 0,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 6,
        "requiredColor": 3
      },
      {
        "x": 6,
        "y": 6,
        "requiredColor": 6
      },
      {
        "x": 9,
        "y": 0,
        "requiredColor": 5
      },
      {
        "x": 3,
        "y": 6,
        "requiredColor": 1
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 1,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 3
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 3
      },
      {
        "type": "filter",
        "count": 1,
        "color": 6
      }
    ],
    "starParts": 7,
    "newColorMoment": [
      3,
      5,
      6
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 3,
        "y": 0,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 3,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 5,
        "y": 4,
        "angle": 90,
        "color": 3
      },
      {
        "type": "filter",
        "x": 6,
        "y": 4,
        "angle": 90,
        "color": 6
      },
      {
        "type": "mirror",
        "x": 9,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 13,
    "title": "拐弯再分光",
    "chapter": 4,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 1,
        "angle": 0,
        "color": 1
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 6,
        "requiredColor": 1
      },
      {
        "x": 8,
        "y": 4,
        "requiredColor": 1
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 2,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 2,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 5,
        "y": 1,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 4,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 14,
    "title": "十字路口",
    "chapter": 4,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 2,
        "angle": 0,
        "color": 1
      },
      {
        "x": 9,
        "y": 0,
        "angle": 180,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 2,
        "requiredColor": 5
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 4,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 2,
    "newColorMoment": [
      5
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 7,
        "y": 0,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 7,
        "y": 2,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 15,
    "title": "一分为三",
    "chapter": 4,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 6,
        "y": 6,
        "requiredColor": 2
      },
      {
        "x": 3,
        "y": 6,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 1,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 3,
        "y": 3,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 8,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 6,
        "y": 5,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 3,
        "y": 5,
        "angle": 90,
        "color": 4
      }
    ]
  },
  {
    "levelId": 16,
    "title": "层层过滤",
    "chapter": 4,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 1,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 1,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 5,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 2,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "filter",
        "count": 1,
        "color": 3
      },
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      3
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "filter",
        "x": 2,
        "y": 1,
        "angle": 0,
        "color": 3
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 1,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 5,
        "y": 3,
        "angle": 90,
        "color": 2
      }
    ]
  },
  {
    "levelId": 17,
    "title": "各取所需",
    "chapter": 5,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 3,
        "requiredColor": 2
      },
      {
        "x": 9,
        "y": 5,
        "requiredColor": 5
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 8,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 5
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      5
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 4,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 3,
        "angle": 0,
        "color": 2
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 6,
        "y": 5,
        "angle": 0,
        "color": 5
      }
    ]
  },
  {
    "levelId": 18,
    "title": "三色归宗",
    "chapter": 5,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "x": 9,
        "y": 0,
        "angle": 180,
        "color": 2
      },
      {
        "x": 0,
        "y": 5,
        "angle": 0,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 1,
        "requiredColor": 3
      },
      {
        "x": 4,
        "y": 6,
        "requiredColor": 7
      },
      {
        "x": 9,
        "y": 5,
        "requiredColor": 1
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 6,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      3,
      7
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 4,
        "y": 0,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 1,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 5,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 5,
        "angle": 0,
        "color": 1
      }
    ]
  },
  {
    "levelId": 19,
    "title": "湖底回廊",
    "chapter": 5,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 6,
        "angle": 270,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 0,
        "requiredColor": 6
      },
      {
        "x": 4,
        "y": 6,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 9,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 2
      },
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 0,
        "y": 2,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 2,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 2,
        "angle": 135
      },
      {
        "type": "filter",
        "x": 4,
        "y": 4,
        "angle": 90,
        "color": 2
      }
    ]
  },
  {
    "levelId": 20,
    "title": "双向奔赴",
    "chapter": 5,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "x": 9,
        "y": 0,
        "angle": 180,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 5,
        "requiredColor": 1
      },
      {
        "x": 9,
        "y": 4,
        "requiredColor": 1
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 8,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 5,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 5,
        "y": 1,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 5,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 0,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 4,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 21,
    "title": "暗巷三色",
    "chapter": 6,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 6,
        "angle": 270,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 1,
        "requiredColor": 1
      },
      {
        "x": 9,
        "y": 3,
        "requiredColor": 2
      },
      {
        "x": 9,
        "y": 5,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 7,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 2
      },
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 6,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 0,
        "y": 1,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 1,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 5,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 7,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 7,
        "y": 3,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 22,
    "title": "反弹长廊",
    "chapter": 6,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 6,
        "angle": 270,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 4,
        "requiredColor": 5
      },
      {
        "x": 6,
        "y": 6,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 8,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      },
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 5
      },
      {
        "type": "filter",
        "count": 1,
        "color": 3
      }
    ],
    "starParts": 6,
    "newColorMoment": [
      3,
      5
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 0,
        "y": 2,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 2,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 4,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 4,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 8,
        "y": 4,
        "angle": 0,
        "color": 5
      },
      {
        "type": "filter",
        "x": 6,
        "y": 5,
        "angle": 90,
        "color": 3
      }
    ]
  },
  {
    "levelId": 23,
    "title": "紫黄配对",
    "chapter": 6,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 1,
        "angle": 0,
        "color": 5
      },
      {
        "x": 0,
        "y": 5,
        "angle": 0,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 1,
        "requiredColor": 4
      },
      {
        "x": 9,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 6,
        "y": 6,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 1,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      }
    ],
    "starParts": 5,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 4,
        "y": 1,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 1,
        "angle": 0,
        "color": 4
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 3,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 6,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 5,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 24,
    "title": "星云之巅",
    "chapter": 6,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 0,
        "angle": 0,
        "color": 7
      },
      {
        "x": 0,
        "y": 6,
        "angle": 0,
        "color": 1
      },
      {
        "x": 6,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 0,
        "requiredColor": 2
      },
      {
        "x": 9,
        "y": 2,
        "requiredColor": 1
      },
      {
        "x": 6,
        "y": 4,
        "requiredColor": 5
      },
      {
        "x": 3,
        "y": 6,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 8,
        "y": 3
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "mirror",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 3
      }
    ],
    "starParts": 7,
    "newColorMoment": [
      3,
      5
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 3,
        "y": 0,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 0,
        "angle": 0,
        "color": 2
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 4,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 3,
        "y": 5,
        "angle": 90,
        "color": 3
      },
      {
        "type": "filter",
        "x": 5,
        "y": 4,
        "angle": 0,
        "color": 1
      },
      {
        "type": "mirror",
        "x": 1,
        "y": 6,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 1,
        "y": 2,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 25,
    "title": "一束变多束",
    "chapter": 7,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 5,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 3,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 8,
        "y": 3
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "mirror",
        "count": 1
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 3,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 4,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 26,
    "title": "双光合璧",
    "chapter": 7,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 3,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 4,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 1,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 3,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 27,
    "title": "拆解彩虹",
    "chapter": 7,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 2,
        "angle": 180,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 0,
        "requiredColor": 1
      },
      {
        "x": 7,
        "y": 0,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 5,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 8,
        "y": 2,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 8,
        "y": 1,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 7,
        "y": 2,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 1,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 6,
        "y": 2,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 28,
    "title": "折返小径",
    "chapter": 7,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 1,
        "angle": 180,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 6,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 1,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 5,
        "y": 1,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 3,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 29,
    "title": "三朵花开",
    "chapter": 8,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 3,
        "angle": 180,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 1,
        "requiredColor": 5
      },
      {
        "x": 6,
        "y": 2,
        "requiredColor": 5
      },
      {
        "x": 4,
        "y": 3,
        "requiredColor": 5
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 7,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      }
    ],
    "starParts": 2,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 8,
        "y": 3,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 3,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 30,
    "title": "汇流成川",
    "chapter": 8,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 6,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 5,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 5,
        "y": 4
      },
      {
        "x": 0,
        "y": 5
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 0,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 31,
    "title": "白光深处",
    "chapter": 8,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 3,
        "angle": 180,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 0,
        "requiredColor": 1
      },
      {
        "x": 4,
        "y": 3,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 1,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 3,
    "newColorMoment": [
      1,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 1,
        "angle": 90,
        "color": 1
      },
      {
        "type": "filter",
        "x": 5,
        "y": 3,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 32,
    "title": "三次回眸",
    "chapter": 8,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 5,
        "y": 6,
        "angle": 270,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 1,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 3,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 5,
        "y": 3,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 3,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 1,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 33,
    "title": "四喜临门",
    "chapter": 9,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 2,
        "angle": 0,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 3,
        "requiredColor": 5
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 5
      },
      {
        "x": 6,
        "y": 2,
        "requiredColor": 5
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 8,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      }
    ],
    "starParts": 2,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 2,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 2,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 34,
    "title": "相聚成彩",
    "chapter": 9,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 4,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 4,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 0,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 4,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 35,
    "title": "提取纯色",
    "chapter": 9,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 5,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 2,
        "requiredColor": 2
      },
      {
        "x": 4,
        "y": 5,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 3,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 3,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 5,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 3,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 5,
        "y": 5,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 36,
    "title": "绕过石墙",
    "chapter": 9,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 1,
        "angle": 180,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 3,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 9,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 4,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 4,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 37,
    "title": "满园春色",
    "chapter": 10,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 5,
        "angle": 0,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 1,
        "y": 6,
        "requiredColor": 6
      },
      {
        "x": 2,
        "y": 6,
        "requiredColor": 6
      },
      {
        "x": 4,
        "y": 5,
        "requiredColor": 6
      }
    ],
    "walls": [
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 6,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "mirror",
        "count": 1
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 1,
        "y": 5,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 5,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 6,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 38,
    "title": "光的约定",
    "chapter": 10,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 3,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 3,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 8,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 3,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 39,
    "title": "分门别类",
    "chapter": 10,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 5,
        "angle": 180,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 3,
        "requiredColor": 2
      },
      {
        "x": 2,
        "y": 5,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 3,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 5,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 4,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 5,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 5,
        "y": 4,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 3,
        "y": 5,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 40,
    "title": "光之走廊",
    "chapter": 10,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 7,
        "y": 6,
        "angle": 270,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 5,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 0,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 3,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 5,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 41,
    "title": "光雨纷飞",
    "chapter": 11,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 5,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "requiredColor": 6
      },
      {
        "x": 5,
        "y": 3,
        "requiredColor": 6
      },
      {
        "x": 4,
        "y": 5,
        "requiredColor": 6
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 3,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      }
    ],
    "starParts": 2,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 5,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 5,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 42,
    "title": "殊途同归",
    "chapter": 11,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 4,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 4,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 4,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 43,
    "title": "颜色筛子",
    "chapter": 11,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 1,
        "requiredColor": 1
      },
      {
        "x": 6,
        "y": 1,
        "requiredColor": 2
      },
      {
        "x": 3,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 3,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 2,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 4,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 2,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 4,
        "y": 4,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 44,
    "title": "曲径通幽",
    "chapter": 11,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 5,
        "angle": 180,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 0,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 7,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 6,
        "y": 5,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 2,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 2,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 45,
    "title": "花开五瓣",
    "chapter": 12,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 2,
        "requiredColor": 6
      },
      {
        "x": 6,
        "y": 3,
        "requiredColor": 6
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 6
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 2,
        "y": 5
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 8,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "mirror",
        "count": 1
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 2,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 4,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 46,
    "title": "两全其美",
    "chapter": 12,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 6,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 4,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 1,
        "y": 5
      },
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 9,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 47,
    "title": "光的过滤",
    "chapter": 12,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 1,
        "y": 5,
        "requiredColor": 1
      },
      {
        "x": 3,
        "y": 3,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 5,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 3,
    "newColorMoment": [
      1,
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 1,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 1,
        "y": 4,
        "angle": 90,
        "color": 1
      },
      {
        "type": "filter",
        "x": 2,
        "y": 3,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 48,
    "title": "山重水复",
    "chapter": 12,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 3,
        "y": 0,
        "angle": 90,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 5,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 8,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      }
    ],
    "starParts": 3,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 3,
        "y": 2,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 2,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 49,
    "title": "抽丝剥茧",
    "chapter": 13,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 1,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 6,
        "y": 1,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 5,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 1,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 2,
        "y": 2,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 1,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 4,
        "y": 3,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 5,
        "y": 1,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 50,
    "title": "齐放",
    "chapter": 13,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 3,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 2,
        "requiredColor": 6
      },
      {
        "x": 6,
        "y": 2,
        "requiredColor": 6
      },
      {
        "x": 3,
        "y": 1,
        "requiredColor": 6
      },
      {
        "x": 2,
        "y": 2,
        "requiredColor": 6
      },
      {
        "x": 2,
        "y": 3,
        "requiredColor": 6
      }
    ],
    "walls": [
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 9,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 4
      },
      {
        "type": "mirror",
        "count": 2
      }
    ],
    "starParts": 6,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 8,
        "y": 3,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 3,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 1,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 2,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 51,
    "title": "光影交响",
    "chapter": 13,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 9,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 5,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 6,
        "y": 4,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 52,
    "title": "三江汇流",
    "chapter": 13,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 2,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 1,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 0,
        "y": 1
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 9,
        "y": 3
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 2,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 1,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 53,
    "title": "分解再汇合",
    "chapter": 14,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 2,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 4,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 2,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 2,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 5,
        "y": 2,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 6,
        "y": 4,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 54,
    "title": "柳暗花明",
    "chapter": 14,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 5,
        "y": 0,
        "angle": 90,
        "color": 1
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 4,
        "requiredColor": 1
      },
      {
        "x": 8,
        "y": 3,
        "requiredColor": 1
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 0,
        "y": 3
      },
      {
        "x": 0,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 5,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 5,
        "y": 4,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 4,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 1,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 3,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 55,
    "title": "提纯",
    "chapter": 14,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 2,
        "angle": 180,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 0,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 0,
        "requiredColor": 2
      },
      {
        "x": 3,
        "y": 2,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 2,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 2,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 1,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 2,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 5,
        "y": 1,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 4,
        "y": 2,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 56,
    "title": "万花筒",
    "chapter": 14,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 2,
        "angle": 0,
        "color": 1
      }
    ],
    "targets": [
      {
        "x": 1,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 3,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 6,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 7,
        "y": 2,
        "requiredColor": 1
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 0,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 3
      },
      {
        "type": "mirror",
        "count": 1
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 1,
        "y": 2,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 2,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 2,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 3,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 57,
    "title": "层层递进",
    "chapter": 15,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 2,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 0,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 0,
        "y": 3
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 2,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 0,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 5,
        "y": 0,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 6,
        "y": 2,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 58,
    "title": "同心协力",
    "chapter": 15,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 5,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 4,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 2,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 5,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 59,
    "title": "光之迷宫",
    "chapter": 15,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 2,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 1,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 2,
        "y": 4
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 5,
        "y": 3
      },
      {
        "x": 4,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 2,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 6,
        "y": 1,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 6,
        "y": 2,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 60,
    "title": "回旋楼梯",
    "chapter": 15,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 5,
        "angle": 0,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 0,
        "requiredColor": 3
      },
      {
        "x": 5,
        "y": 1,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 2,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 2,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 2,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 1,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 61,
    "title": "三原色",
    "chapter": 16,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 2,
        "requiredColor": 1
      },
      {
        "x": 6,
        "y": 1,
        "requiredColor": 2
      },
      {
        "x": 3,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 4,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 7,
        "y": 3,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 4,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 2,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 4,
        "y": 4,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 62,
    "title": "满树繁花",
    "chapter": 16,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 5,
        "angle": 180,
        "color": 1
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 4,
        "requiredColor": 1
      },
      {
        "x": 7,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 6,
        "y": 4,
        "requiredColor": 1
      },
      {
        "x": 2,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 1,
        "y": 5,
        "requiredColor": 1
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 1
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 7,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 4
      },
      {
        "type": "mirror",
        "count": 3
      }
    ],
    "starParts": 7,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 5,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 4,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 5,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 3,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 5,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 4,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 5,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 63,
    "title": "双重奏",
    "chapter": 16,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 4,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 1,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 6,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 6,
        "y": 4,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 64,
    "title": "光之会师",
    "chapter": 16,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 2,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 3,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 7,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 2,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 65,
    "title": "协奏曲",
    "chapter": 17,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 9,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 5,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 5,
        "y": 4,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 66,
    "title": "穿林打叶",
    "chapter": 17,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 5,
        "y": 6,
        "angle": 270,
        "color": 1
      }
    ],
    "targets": [
      {
        "x": 0,
        "y": 1,
        "requiredColor": 1
      },
      {
        "x": 1,
        "y": 0,
        "requiredColor": 1
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 6,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 5,
        "y": 4,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 4,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 1,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 1,
        "y": 1,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 67,
    "title": "拆光盒",
    "chapter": 17,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 2,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 1,
        "y": 4,
        "requiredColor": 1
      },
      {
        "x": 2,
        "y": 5,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 3,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 1,
        "y": 2,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 1,
        "y": 3,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 2,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 2,
        "y": 4,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 4,
        "y": 2,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 68,
    "title": "光之喷泉",
    "chapter": 17,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 4,
        "angle": 0,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 1,
        "y": 5,
        "requiredColor": 3
      },
      {
        "x": 1,
        "y": 6,
        "requiredColor": 3
      },
      {
        "x": 3,
        "y": 6,
        "requiredColor": 3
      },
      {
        "x": 4,
        "y": 5,
        "requiredColor": 3
      },
      {
        "x": 5,
        "y": 4,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 3,
        "y": 3
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 4,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 4
      },
      {
        "type": "mirror",
        "count": 1
      }
    ],
    "starParts": 5,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 1,
        "y": 4,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 6,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 4,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 4,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 69,
    "title": "大合奏",
    "chapter": 18,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 3,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 5,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 3,
        "y": 1
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 5,
        "y": 3,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 6,
        "y": 4,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 70,
    "title": "百川归海",
    "chapter": 18,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 4,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 4,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 2,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 4,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 71,
    "title": "光影织锦",
    "chapter": 18,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 2,
        "angle": 0,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 4,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 7,
        "y": 5
      },
      {
        "x": 0,
        "y": 0
      },
      {
        "x": 7,
        "y": 3
      },
      {
        "x": 8,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 2,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 4,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 4,
        "y": 4,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 4,
        "y": 2,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 72,
    "title": "九曲回廊",
    "chapter": 18,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 6,
        "y": 0,
        "angle": 90,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 1,
        "y": 4,
        "requiredColor": 6
      },
      {
        "x": 2,
        "y": 2,
        "requiredColor": 6
      }
    ],
    "walls": [
      {
        "x": 0,
        "y": 4
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 8,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 6,
        "y": 2,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 2,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 4,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 4,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 73,
    "title": "错落有致",
    "chapter": 19,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 2,
        "angle": 180,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 1,
        "requiredColor": 1
      },
      {
        "x": 4,
        "y": 2,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 5,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 2,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 6,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 5,
        "y": 2,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 74,
    "title": "棱镜之后",
    "chapter": 19,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 1,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 3,
        "requiredColor": 1
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 7,
        "y": 1,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 9,
        "y": 3
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 1,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 2,
        "y": 2,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 1,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 4,
        "y": 3,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 6,
        "y": 1,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 75,
    "title": "五子登科",
    "chapter": 19,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 2,
        "requiredColor": 5
      },
      {
        "x": 7,
        "y": 3,
        "requiredColor": 5
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 5
      },
      {
        "x": 1,
        "y": 3,
        "requiredColor": 5
      },
      {
        "x": 1,
        "y": 4,
        "requiredColor": 5
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 9,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 4
      },
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 8,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 8,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 2,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 3,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 2,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 3,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 76,
    "title": "繁复之美",
    "chapter": 19,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 3,
        "requiredColor": 2
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 2,
        "y": 2
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 0,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 5,
        "y": 3,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 5,
        "y": 4,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 77,
    "title": "光影万花筒",
    "chapter": 20,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 4,
        "requiredColor": 1
      },
      {
        "x": 1,
        "y": 5,
        "requiredColor": 2
      },
      {
        "x": 6,
        "y": 3,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 4,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "mirror",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 7,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 4,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 4,
        "y": 4,
        "angle": 0,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 5,
        "angle": 135
      },
      {
        "type": "filter",
        "x": 2,
        "y": 5,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 5,
        "y": 3,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 78,
    "title": "峰回路转",
    "chapter": 20,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 3,
        "angle": 180,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 3,
        "y": 1,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 4
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 1,
        "y": 1
      },
      {
        "x": 4,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 5,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 1,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 4,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 4,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 79,
    "title": "彩虹之约",
    "chapter": 20,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 3,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 3,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 8,
        "y": 4
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 1,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 3,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 80,
    "title": "千回百转",
    "chapter": 20,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 2,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 3,
        "y": 2
      },
      {
        "x": 3,
        "y": 0
      },
      {
        "x": 3,
        "y": 4
      },
      {
        "x": 6,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 2,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 5,
        "y": 2,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 6,
        "y": 4,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 81,
    "title": "滤光工坊",
    "chapter": 21,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 3,
        "angle": 180,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 8,
        "y": 1,
        "requiredColor": 1
      },
      {
        "x": 6,
        "y": 1,
        "requiredColor": 2
      },
      {
        "x": 3,
        "y": 3,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 6,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 8,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 8,
        "y": 2,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 6,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 6,
        "y": 2,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 4,
        "y": 3,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 82,
    "title": "花团锦簇",
    "chapter": 21,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 1,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 2,
        "y": 5,
        "requiredColor": 2
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 6,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 9,
        "y": 3,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 5,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 4
      },
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 8,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 4,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 5,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 4,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 7,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 4,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 83,
    "title": "光之密语",
    "chapter": 21,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 3,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 7,
        "y": 0
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 3,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 4,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 3,
        "y": 4,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 4,
        "y": 3,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 84,
    "title": "精雕细琢",
    "chapter": 21,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 3,
        "angle": 180,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 1,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 3,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 2
      },
      {
        "x": 4,
        "y": 3
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 8,
        "y": 5
      },
      {
        "x": 9,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 6,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 6,
        "y": 3,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 85,
    "title": "长路弯弯",
    "chapter": 22,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 2,
        "requiredColor": 3
      },
      {
        "x": 5,
        "y": 1,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 6
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 3,
        "y": 5
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 9,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 5,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 4,
        "y": 3,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 8,
        "y": 2,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 2,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 86,
    "title": "汇聚",
    "chapter": 22,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 3,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 5,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 8,
        "y": 1
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 5,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 3,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 87,
    "title": "登峰造极",
    "chapter": 22,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 2,
        "angle": 180,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 1,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 6
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 3,
        "y": 6
      },
      {
        "x": 1,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 2,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 6,
        "y": 1,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 6,
        "y": 2,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 88,
    "title": "去芜存菁",
    "chapter": 22,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 6,
        "requiredColor": 1
      },
      {
        "x": 3,
        "y": 5,
        "requiredColor": 2
      },
      {
        "x": 6,
        "y": 3,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 8,
        "y": 6
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 1,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 2,
        "y": 5,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 3,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 3,
        "y": 4,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 5,
        "y": 3,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 89,
    "title": "星光点点",
    "chapter": 23,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 4,
        "angle": 180,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 9,
        "y": 3,
        "requiredColor": 2
      },
      {
        "x": 6,
        "y": 3,
        "requiredColor": 2
      },
      {
        "x": 4,
        "y": 2,
        "requiredColor": 2
      },
      {
        "x": 1,
        "y": 2,
        "requiredColor": 2
      },
      {
        "x": 1,
        "y": 4,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 6,
        "y": 6
      },
      {
        "x": 2,
        "y": 0
      },
      {
        "x": 6,
        "y": 0
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 4
      },
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 8,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 3,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 2,
        "angle": 135
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 2,
        "angle": 45
      }
    ]
  },
  {
    "levelId": 90,
    "title": "光的终极考验",
    "chapter": 23,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 4,
        "angle": 0,
        "color": 6
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 6,
        "requiredColor": 2
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 4,
        "y": 1
      },
      {
        "x": 2,
        "y": 1
      },
      {
        "x": 7,
        "y": 2
      },
      {
        "x": 9,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 6,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 4,
        "y": 6,
        "angle": 0,
        "color": 2
      },
      {
        "type": "filter",
        "x": 3,
        "y": 4,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 91,
    "title": "光影交响 · 续",
    "chapter": 23,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 3,
        "angle": 180,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 1,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 3,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 4,
        "y": 4
      },
      {
        "x": 8,
        "y": 0
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 5,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 3,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 5,
        "y": 1,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 6,
        "y": 3,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 92,
    "title": "折角长廊",
    "chapter": 23,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 1,
        "y": 0,
        "angle": 90,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 0,
        "requiredColor": 4
      },
      {
        "x": 0,
        "y": 1,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 6
      },
      {
        "x": 6,
        "y": 4
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 6,
        "y": 1
      },
      {
        "x": 3,
        "y": 1
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 5,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 1,
        "y": 4,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 4,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 2,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 2,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 1,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 93,
    "title": "合光",
    "chapter": 24,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 5,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 3,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 7,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 4,
        "y": 6
      },
      {
        "x": 1,
        "y": 4
      },
      {
        "x": 9,
        "y": 5
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 0,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 5,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 3,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 5,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 94,
    "title": "分解再汇合 · 续",
    "chapter": 24,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 4,
        "angle": 0,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 4,
        "y": 6,
        "requiredColor": 1
      },
      {
        "x": 4,
        "y": 4,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 5,
        "y": 5
      },
      {
        "x": 5,
        "y": 1
      },
      {
        "x": 4,
        "y": 5
      },
      {
        "x": 8,
        "y": 3
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 6,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 3,
        "y": 6,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 3,
        "y": 4,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 95,
    "title": "色之分解",
    "chapter": 24,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 2,
        "angle": 0,
        "color": 7
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 5,
        "requiredColor": 1
      },
      {
        "x": 3,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 4
      }
    ],
    "walls": [
      {
        "x": 7,
        "y": 4
      },
      {
        "x": 1,
        "y": 3
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 4,
        "y": 4
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      },
      {
        "type": "filter",
        "count": 1,
        "color": 4
      }
    ],
    "starParts": 5,
    "newColorMoment": [
      1,
      2,
      4
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "filter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 2,
        "y": 2,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 2,
        "y": 4,
        "angle": 90,
        "color": 1
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 2,
        "angle": 0
      },
      {
        "type": "filter",
        "x": 3,
        "y": 3,
        "angle": 90,
        "color": 2
      },
      {
        "type": "filter",
        "x": 4,
        "y": 2,
        "angle": 0,
        "color": 4
      }
    ]
  },
  {
    "levelId": 96,
    "title": "一树百获",
    "chapter": 24,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 4,
        "angle": 0,
        "color": 5
      }
    ],
    "targets": [
      {
        "x": 2,
        "y": 6,
        "requiredColor": 5
      },
      {
        "x": 3,
        "y": 5,
        "requiredColor": 5
      },
      {
        "x": 6,
        "y": 5,
        "requiredColor": 5
      },
      {
        "x": 4,
        "y": 6,
        "requiredColor": 5
      },
      {
        "x": 7,
        "y": 4,
        "requiredColor": 5
      }
    ],
    "walls": [
      {
        "x": 1,
        "y": 2
      },
      {
        "x": 5,
        "y": 2
      },
      {
        "x": 7,
        "y": 1
      },
      {
        "x": 7,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 4
      },
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 8,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 1,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 1,
        "y": 6,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 2,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 5,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 4,
        "y": 5,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 4,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 6,
        "angle": 135
      }
    ]
  },
  {
    "levelId": 97,
    "title": "层层递进 · 续",
    "chapter": 25,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 2,
        "angle": 180,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 0,
        "requiredColor": 1
      },
      {
        "x": 5,
        "y": 2,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 2,
        "y": 3
      },
      {
        "x": 7,
        "y": 6
      },
      {
        "x": 8,
        "y": 3
      },
      {
        "x": 4,
        "y": 0
      },
      {
        "x": 5,
        "y": 3
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 1
      },
      {
        "type": "mirror",
        "count": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 1
      },
      {
        "type": "filter",
        "count": 1,
        "color": 2
      }
    ],
    "starParts": 4,
    "newColorMoment": [
      1,
      2
    ],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 2,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 0,
        "angle": 45
      },
      {
        "type": "filter",
        "x": 6,
        "y": 0,
        "angle": 0,
        "color": 1
      },
      {
        "type": "filter",
        "x": 6,
        "y": 2,
        "angle": 0,
        "color": 2
      }
    ]
  },
  {
    "levelId": 98,
    "title": "处处花开",
    "chapter": 25,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 9,
        "y": 5,
        "angle": 180,
        "color": 2
      }
    ],
    "targets": [
      {
        "x": 6,
        "y": 3,
        "requiredColor": 2
      },
      {
        "x": 5,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 3,
        "y": 4,
        "requiredColor": 2
      },
      {
        "x": 1,
        "y": 5,
        "requiredColor": 2
      }
    ],
    "walls": [
      {
        "x": 9,
        "y": 0
      },
      {
        "x": 8,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 7,
        "y": 6
      }
    ],
    "inventory": [
      {
        "type": "splitter",
        "count": 3
      },
      {
        "type": "mirror",
        "count": 1
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "splitter"
      }
    ],
    "solution": [
      {
        "type": "splitter",
        "x": 7,
        "y": 5,
        "angle": 0
      },
      {
        "type": "mirror",
        "x": 7,
        "y": 3,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 5,
        "y": 5,
        "angle": 0
      },
      {
        "type": "splitter",
        "x": 3,
        "y": 5,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 99,
    "title": "镜中山路",
    "chapter": 25,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 2,
        "y": 0,
        "angle": 90,
        "color": 3
      }
    ],
    "targets": [
      {
        "x": 3,
        "y": 2,
        "requiredColor": 3
      },
      {
        "x": 4,
        "y": 1,
        "requiredColor": 3
      }
    ],
    "walls": [
      {
        "x": 5,
        "y": 6
      },
      {
        "x": 1,
        "y": 0
      },
      {
        "x": 0,
        "y": 6
      },
      {
        "x": 9,
        "y": 3
      },
      {
        "x": 1,
        "y": 5
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 3
      },
      {
        "type": "splitter",
        "count": 1
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 2,
        "y": 4,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 4,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 6,
        "y": 2,
        "angle": 45
      },
      {
        "type": "splitter",
        "x": 4,
        "y": 2,
        "angle": 0
      }
    ]
  },
  {
    "levelId": 100,
    "title": "异途同归",
    "chapter": 25,
    "gridSize": {
      "cols": 10,
      "rows": 7
    },
    "emitters": [
      {
        "x": 0,
        "y": 3,
        "angle": 0,
        "color": 1
      },
      {
        "x": 1,
        "y": 0,
        "angle": 90,
        "color": 2
      },
      {
        "x": 2,
        "y": 6,
        "angle": 270,
        "color": 4
      }
    ],
    "targets": [
      {
        "x": 5,
        "y": 3,
        "requiredColor": 7
      }
    ],
    "walls": [
      {
        "x": 6,
        "y": 0
      },
      {
        "x": 0,
        "y": 2
      },
      {
        "x": 9,
        "y": 2
      },
      {
        "x": 6,
        "y": 2
      },
      {
        "x": 8,
        "y": 2
      }
    ],
    "inventory": [
      {
        "type": "mirror",
        "count": 4
      }
    ],
    "starParts": 4,
    "newColorMoment": [],
    "hints": [
      {
        "type": "highlightInventory",
        "item": "mirror"
      }
    ],
    "solution": [
      {
        "type": "mirror",
        "x": 1,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 1,
        "angle": 45
      },
      {
        "type": "mirror",
        "x": 2,
        "y": 5,
        "angle": 135
      },
      {
        "type": "mirror",
        "x": 5,
        "y": 5,
        "angle": 135
      }
    ]
  }
];
