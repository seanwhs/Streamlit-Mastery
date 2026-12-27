/**
 * Streamlit Playground entrypoint: sample switcher + sandbox reset.
 * MIT licensed.
 */
import "./style.css";
import { StreamlitRuntime } from "./engine/runtime";
import { SAMPLE_APPS, findSample } from "./engine/sampleApps";
import { mountSample } from "./ui/render";

const appRoot = document.getElementById("app");

if (!appRoot) {
  throw new Error("Streamlit Playground: #app root element is missing.");
}

const topbar = document.createElement("div");
topbar.className = "pg-topbar";
const heading = document.createElement("h1");
heading.textContent = "Streamlit Playground — execution-model sandbox";
const select = document.createElement("select");
select.setAttribute("aria-label", "Choose a sample app");
for (const sample of SAMPLE_APPS) {
  const option = document.createElement("option");
  option.value = sample.id;
  option.textContent = `${sample.name} (${sample.tutorialPart.replace(".md", "").replace("part-", "part ")})`;
  select.appendChild(option);
}
const resetButton = document.createElement("button");
resetButton.type = "button";
resetButton.textContent = "Reset Sandbox State";
resetButton.setAttribute("aria-label", "Reset sandbox state");
topbar.appendChild(heading);
topbar.appendChild(select);
topbar.appendChild(resetButton);
appRoot.appendChild(topbar);

const blurb = document.createElement("p");
blurb.className = "pg-blurb";
appRoot.appendChild(blurb);

const stage = document.createElement("div");
stage.setAttribute("aria-live", "polite");
appRoot.appendChild(stage);

const footer = document.createElement("div");
footer.className = "pg-footer";
footer.textContent =
  "Client-side sandbox: everything runs in your browser — reruns, session state and caches are simulated, no server involved. " +
  "Sample data is illustrative. Part of the Streamlit Mastery project (MIT).";
appRoot.appendChild(footer);

let runtime: StreamlitRuntime | null = null;

function loadSample(id: string): void {
  const def = findSample(id);
  if (!def) return;
  runtime = new StreamlitRuntime(def);
  blurb.textContent = `${def.blurb} — open tutorial ${def.tutorialPart} for the full walkthrough.`;
  mountSample(stage, runtime);
}

select.addEventListener("change", () => {
  loadSample(select.value);
});

resetButton.addEventListener("click", () => {
  if (runtime) {
    runtime.reset();
    mountSample(stage, runtime);
  }
});

loadSample(select.value);
