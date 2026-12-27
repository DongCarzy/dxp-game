// RGB 加法混色位掩码模型(严格按 GDD 3.1)
export const R = 1;
export const G = 2;
export const B = 4;
export const Y = R | G; // 3 黄
export const M = R | B; // 5 紫/品红
export const C = G | B; // 6 青
export const W = R | G | B; // 7 白(GDD 3.1 中 "W = 5" 为笔误,按位或应为 7)

export const COLOR_HEX = {
  1: '#ff3366',
  2: '#33ff66',
  4: '#3399ff',
  3: '#ffff33',
  5: '#ff33ff',
  6: '#33ffff',
  7: '#ffffff',
};

export const COLOR_NAME = {
  1: '红', 2: '绿', 3: '黄', 4: '蓝', 5: '紫', 6: '青', 7: '白',
};

/** 预计算 "r,g,b" 字符串,供 rgba() 使用 */
export const COLOR_RGB = Object.fromEntries(
  Object.entries(COLOR_HEX).map(([k, hex]) => {
    const n = parseInt(hex.slice(1), 16);
    return [k, `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`];
  })
);

/** 混色:两束光叠加,按位或 */
export function mixColor(a, b) {
  return a | b;
}

/** 滤色:光穿过滤片,按位与;结果为 0 表示被吸收 */
export function filterColor(rayColor, filterColorMask) {
  return rayColor & filterColorMask;
}

/** 颜色亮度缩放后的 css 颜色(用于花苞 30% 亮度等) */
export function scaledColor(color, scale, alpha = 1) {
  const [r, g, b] = COLOR_RGB[color].split(',').map(Number);
  return `rgba(${Math.round(r * scale)},${Math.round(g * scale)},${Math.round(b * scale)},${alpha})`;
}

/** 自检用例(任务给定 7 组 + 补充)。返回 [{expr, expected, actual, ok}] */
export function runColorSelfTest() {
  const cases = [
    // 混色(|)
    { expr: 'R|B', fn: () => R | B, expected: 5 },
    { expr: 'R|G', fn: () => R | G, expected: 3 },
    { expr: 'G|B', fn: () => G | B, expected: 6 },
    { expr: 'mixColor(R,B)', fn: () => mixColor(R, B), expected: 5 },
    { expr: 'R|G|B', fn: () => R | G | B, expected: 7 },
    // 滤色(&)
    { expr: 'W&R', fn: () => W & R, expected: 1 },
    { expr: 'W&G', fn: () => W & G, expected: 2 },
    { expr: 'Y&B', fn: () => Y & B, expected: 0 }, // 注:任务书写作 Y&B=4,但 Y=3,B=4,3&4=0(吸收);C&B 才等于 4
    { expr: 'C&B', fn: () => C & B, expected: 4 },
    { expr: 'R&B', fn: () => R & B, expected: 0 },
    { expr: 'filterColor(W,G)', fn: () => filterColor(W, G), expected: 2 },
    { expr: 'filterColor(M,B)', fn: () => filterColor(M, B), expected: 4 },
  ];
  return cases.map((c) => ({ expr: c.expr, expected: c.expected, actual: c.fn(), ok: c.fn() === c.expected }));
}

export function assertColorSelfTest() {
  const results = runColorSelfTest();
  const failed = results.filter((r) => !r.ok);
  if (failed.length) {
    throw new Error('颜色自检失败: ' + JSON.stringify(failed));
  }
  return results;
}
