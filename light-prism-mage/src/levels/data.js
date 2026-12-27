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
  }
];
