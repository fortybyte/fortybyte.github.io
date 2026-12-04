/* Shared by the projection, its embedded science scenes and the speaker window. */
window.courseControls = {
  channel: 'cosmology-course',
  keyAction(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return null;
    const key = event.key.toLowerCase();
    const widget = event.target.closest?.('input, textarea, select, button, a, [contenteditable="true"]');
    if (widget && !['n', 'r', 'p', 'escape'].includes(key)) return null;
    if (['arrowright','arrowdown','pagedown','enter',' '].includes(key)) return 'next';
    if (['arrowleft','arrowup','pageup','backspace'].includes(key)) return 'previous';
    return {home:'first', end:'last', n:'notes', r:'replay', p:'pause', escape:'escape'}[key] || null;
  },
  send(target, type, data = {}) {
    target?.postMessage({channel:this.channel, type, ...data}, '*');
  }
};
