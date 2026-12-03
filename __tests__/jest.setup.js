jest.doMock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

jest.doMock('react-native-reanimated', () => {
  const { View, Text, Image, ScrollView } = require('react-native');
  const animChain = () => ({
    duration: () => animChain(),
    delay: () => animChain(),
  });
  return {
    __esModule: true,
    default: {
      View,
      Text,
      Image,
      ScrollView,
      createAnimatedComponent: Comp => Comp,
    },
    View,
    Text,
    Image,
    ScrollView,
    useSharedValue: initial => ({ value: initial }),
    useAnimatedStyle: fn => fn(),
    useReducedMotion: () => true,
    withTiming: v => v,
    withDelay: (_d, v) => v,
    withSequence: (...args) => args[args.length - 1],
    withRepeat: v => v,
    runOnJS: fn => fn,
    Easing: {
      bezier: () => x => x,
      inOut: () => x => x,
      ease: x => x,
    },
    ZoomIn: animChain(),
    FadeInDown: animChain(),
    FadeOutDown: animChain(),
  };
});

jest.doMock('react-native-gesture-handler', () => {
  const React = require('react');
  const { View } = require('react-native');
  const makeGesture = () => {
    const g = {};
    [
      'activeOffsetX',
      'failOffsetY',
      'runOnJS',
      'onBegin',
      'onUpdate',
      'onEnd',
    ].forEach(m => {
      g[m] = () => g;
    });
    return g;
  };
  return {
    GestureHandlerRootView: ({ children, ...props }) =>
      React.createElement(View, props, children),
    GestureDetector: ({ children }) => children,
    Gesture: {
      Pan: makeGesture,
      Tap: makeGesture,
      Race: (...args) => args[0],
    },
  };
});

jest.doMock('react-native-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ children, ...props }) => React.createElement(View, props, children);
});

jest.doMock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');
  const MockSvg = ({ children, ...props }) =>
    React.createElement(View, props, children);
  return {
    __esModule: true,
    default: MockSvg,
    Svg: MockSvg,
    Path: MockSvg,
    Circle: MockSvg,
    Ellipse: MockSvg,
    Rect: MockSvg,
    Line: MockSvg,
    G: MockSvg,
    Defs: MockSvg,
    LinearGradient: MockSvg,
    Stop: MockSvg,
    Text: MockSvg,
  };
});

jest.doMock('@gorhom/bottom-sheet', () => ({
  BottomSheetModalProvider: ({ children }) => children,
}));

jest.doMock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  const insets = { top: 0, bottom: 0, left: 0, right: 0 };
  const frame = { x: 0, y: 0, width: 390, height: 844 };
  const SafeAreaInsetsContext = React.createContext(insets);
  const SafeAreaFrameContext = React.createContext(frame);
  return {
    SafeAreaProvider: ({ children }) =>
      React.createElement(
        SafeAreaFrameContext.Provider,
        { value: frame },
        React.createElement(
          SafeAreaInsetsContext.Provider,
          { value: insets },
          React.createElement(View, null, children),
        ),
      ),
    SafeAreaView: ({ children, ...props }) =>
      React.createElement(View, props, children),
    SafeAreaInsetsContext,
    SafeAreaFrameContext,
    initialWindowMetrics: { insets, frame },
    useSafeAreaInsets: () => insets,
    useSafeAreaFrame: () => frame,
  };
});

jest.doMock('@shopify/flash-list', () => {
  const React = require('react');
  const { FlatList } = require('react-native');
  return {
    FlashList: React.forwardRef((props, ref) =>
      React.createElement(FlatList, { ...props, ref }),
    ),
  };
});

jest.doMock('@dr.pogodin/react-native-fs', () => ({
  CachesDirectoryPath: '/tmp',
  writeFile: jest.fn(() => Promise.resolve()),
}));

jest.doMock('react-native-share', () => ({
  __esModule: true,
  default: {
    open: jest.fn(() => Promise.resolve()),
  },
}));

jest.doMock('react-native-haptic-feedback', () => ({
  __esModule: true,
  default: {
    trigger: jest.fn(),
  },
}));

jest.doMock('@react-native-community/datetimepicker', () => () => null);
