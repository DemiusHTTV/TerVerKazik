for (const equation of document.querySelectorAll("[data-tex]")) {
  if (typeof katex !== "undefined") {
    katex.render(equation.dataset.tex, equation, {
      displayMode: true,
      throwOnError: false,
      output: "htmlAndMathml",
    });
  }
}

Reveal.initialize({
  width: 1280,
  height: 720,
  margin: 0.035,
  center: false,
  hash: true,
  controls: true,
  progress: true,
  slideNumber: "c/t",
  transition: "none",
  backgroundTransition: "none",
  pdfMaxPagesPerSlide: 1,
  showNotes: false,
  plugins: [RevealNotes],
});
