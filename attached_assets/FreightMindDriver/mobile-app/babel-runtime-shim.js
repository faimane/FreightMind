// Minimal Babel runtime helpers shim for Expo compatibility
const babelHelpers = {
  interopRequireDefault: function(obj) {
    return obj && obj.__esModule ? obj : { default: obj };
  },
  extends: Object.assign || function(target) {
    for (var i = 1; i < arguments.length; i++) {
      var source = arguments[i];
      for (var key in source) {
        if (Object.prototype.hasOwnProperty.call(source, key)) {
          target[key] = source[key];
        }
      }
    }
    return target;
  }
};

module.exports = babelHelpers;