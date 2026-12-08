/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // 页面与卡面（与 design/tokens.json 1:1 对齐）
        bg: '#f6f3ee',
        'bg-deep': '#efe9df',
        card: '#ffffff',
        scrim: 'rgba(30, 25, 20, 0.45)',

        // 墨色层级
        ink: '#2b2a33',
        'ink-2': '#5d5a68',
        'ink-3': '#7e7a89',

        // 线与填充
        line: '#f0ede7',
        'line-2': '#eae5db',
        'line-3': '#d4cec1',
        fill: '#f4f1ea',
        'fill-soft': '#faf8f4',
        track: '#f1efe9',

        // 品牌珊瑚与蜜桃
        coral: '#e2653a',
        'coral-deep': '#d4552c',
        'peach-1': '#ffb38a',
        'peach-2': '#f08150',
        'peach-bg': '#fdeee2',

        // 语义色（全站唯一：支出=青绿，收入=红橙）
        expense: '#16a394',
        income: '#ef5b2e',
        warn: '#e9932f',
        danger: '#e5484d',
        'danger-bg': '#fdecec',
        ok: '#2fa47a',

        // 热力图 5 档
        heatmap: {
          0: '#f1efe9',
          1: '#fde7d6',
          2: '#f8c6a6',
          3: '#ef966c',
          4: '#df6d43',
        },

        // 分类双色图标粉彩底
        pastel: {
          blue: '#cfe0ff',
          apricot: '#ffe0c2',
          teal: '#c6ece5',
          green: '#cdefd1',
          coral: '#ffd9c4',
          red: '#ffd2d3',
          pink: '#ffd3e6',
          purple: '#e6d9ff',
          mint: '#c9f0dd',
          gray: '#e8e6ee',
        },
      },
      spacing: {
        s1: '4px',
        s2: '8px',
        s3: '12px',
        s4: '16px',
        s5: '20px',
        s6: '24px',
        s8: '32px',
        gutter: '16px',
      },
      borderRadius: {
        ctrl: '12px',
        card: '16px',
        dialog: '20px',
        overlay: '24px',
        pill: '999px',
      },
      // 控件尺寸（与 src/theme/tokens.ts 的 layout 1:1 对齐）
      height: {
        btn: '44px',
        keypad: '52px',
        chip: '32px',
        seg: '36px',
        'seg-lg': '40px',
        fab: '56px',
        circ: '36px',
        tabbar: '64px',
      },
      width: {
        fab: '56px',
        circ: '36px',
      },
      fontFamily: {
        // 数字字体：Barlow Semi Condensed（通过 src/assets/fonts 链接）
        num: ['BarlowSemiCondensed-SemiBold', 'sans-serif'],
        'num-regular': ['BarlowSemiCondensed-Regular', 'sans-serif'],
        'num-medium': ['BarlowSemiCondensed-Medium', 'sans-serif'],
        'num-semibold': ['BarlowSemiCondensed-SemiBold', 'sans-serif'],
        'num-bold': ['BarlowSemiCondensed-Bold', 'sans-serif'],
      },
      fontSize: {
        // 文本 6 档
        cap: ['11px', { lineHeight: '15px' }],
        sub: ['12px', { lineHeight: '17px' }],
        body: ['14px', { lineHeight: '20px' }],
        title: ['16px', { lineHeight: '22px' }],
        head: ['18px', { lineHeight: '25px' }],
        greet: ['22px', { lineHeight: '30px' }],

        // 数字 6 档
        'num-sm': ['14px', { lineHeight: '18px' }],
        'num-md': ['18px', { lineHeight: '22px' }],
        'num-tile': ['20px', { lineHeight: '24px' }],
        'num-lg': ['24px', { lineHeight: '28px' }],
        'num-xl': ['32px', { lineHeight: '36px' }],
        'num-2xl': ['40px', { lineHeight: '44px' }],
      },
    },
  },
  plugins: [],
};
