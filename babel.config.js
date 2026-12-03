module.exports = {
  // nativewind/babel 已内置 react-native-css-interop 与 react-native-reanimated/plugin（转发至 worklets），
  // 切勿重复追加 react-native-reanimated/plugin 或 react-native-worklets/plugin。
  presets: ['module:@react-native/babel-preset', 'nativewind/babel'],
};
