// __Name__, the whole language. It gets { src }, and gives back what to print.
// Throw { say: '...' } when something makes no sense. It runs in a worker, so an endless loop can't freeze the page.
const __ID__ = function () {
  const WORDS = {
    shout: rest => rest.toUpperCase(),
    whisper: rest => rest.toLowerCase(),
    forever: () => { for (;;); }
  };
  return function ({ src }) {
    return { say: src.split('\n').filter(l => l.trim()).map(l => {
      const [, word, rest] = l.trim().match(/^(\S+)\s*(.*)$/), f = WORDS[word.toLowerCase()];
      if (!f) throw { say: `"${word}" means nothing to me. I know: ${Object.keys(WORDS).join(', ')}.` };
      return f(rest);
    }).join('\n') };
  };
};
if (typeof module !== 'undefined') module.exports = __ID__;
