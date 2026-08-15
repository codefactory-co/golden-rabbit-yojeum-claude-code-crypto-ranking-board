// React 19 requires this flag so react-dom knows act() calls are meaningful
// in this environment; without it, state updates inside act() still log
// "not wrapped in act" warnings and renderHook()'s result can stay null.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

require('@testing-library/jest-dom');

// jsdom doesn't implement matchMedia. next-themes (and our own useIsMobile
// hook) call it on mount, so without a stub any component that uses it
// throws "window.matchMedia is not a function".
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = function matchMedia(query) {
    return {
      matches: false,
      media: query,
      onchange: null,
      addListener: function () {},
      removeListener: function () {},
      addEventListener: function () {},
      removeEventListener: function () {},
      dispatchEvent: function () {
        return false;
      },
    };
  };
}