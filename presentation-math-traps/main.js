for (const node of document.querySelectorAll("[data-tex]")) {
  katex.render(node.dataset.tex, node, {
    displayMode: true,
    throwOnError: false,
    output: "htmlAndMathml",
  });
}

Reveal.initialize({
  width: 1920,
  height: 1080,
  center: false,
  margin: 0,
  hash: true,
  controls: true,
  progress: true,
  transition: matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : "fade",
  transitionSpeed: "fast",
  pdfMaxPagesPerSlide: 1,
  showNotes: false,
  plugins: [RevealNotes],
});
