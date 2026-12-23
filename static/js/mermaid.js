import mermaid from "../vendor/mermaid-11.17.2/mermaid.esm.min.mjs";

const root = document.documentElement;
const diagrams = [...document.querySelectorAll("pre.mermaid")].map((node) => ({ node, source: node.textContent }));

const draw = async () => {
  const color = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  const paper = color("--body-background-color");
  const ink = color("--body-text-color");
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    themeVariables: {
      darkMode: root.getAttribute("color-scheme") === "dark",
      background: paper,
      edgeLabelBackground: paper,
      primaryColor: paper,
      primaryTextColor: ink,
      primaryBorderColor: color("--primary-color"),
      lineColor: color("--muted"),
      textColor: ink,
      fontFamily: "system-ui, sans-serif",
    },
  });
  for (const { node, source } of diagrams) {
    node.textContent = source;
    delete node.dataset.processed;
  }
  await mermaid.run({ nodes: diagrams.map(({ node }) => node) });
  // On a phone, scroll a wide diagram sideways instead of shrinking its text.
  for (const svg of document.querySelectorAll("pre.mermaid svg")) {
    svg.style.minWidth = `min(${svg.style.maxWidth || "0px"}, 34rem)`;
  }
};

let queue = Promise.resolve();
const redraw = () => { queue = queue.then(draw).catch(console.error); };
new MutationObserver(redraw).observe(root, { attributeFilter: ["color-scheme"] });
// The theme script sets the color scheme when the page is ready. Drawing starts then.
if (root.hasAttribute("color-scheme")) redraw();
