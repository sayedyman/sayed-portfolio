// Shared mutable flag: set by the navbar right before a locale switch, read
// once by the components that mount on the new locale so they can skip their
// enter animations (the content must appear at full opacity immediately,
// not fade in from invisible). Cleared by the mounting components after the
// switch commit, so normal mounts and scroll reveals still animate.
export const localeSwitch = { justSwitched: false };
