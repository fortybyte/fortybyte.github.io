// Deferred after KaTeX so the source remains editable in the deck HTML.
for (const equation of document.querySelectorAll('[data-tex]')) {
  katex.render(equation.dataset.tex, equation, {
    displayMode: !equation.hasAttribute('data-inline'),
    output: 'htmlAndMathml',
    throwOnError: true,
    trust: false
  });
}
