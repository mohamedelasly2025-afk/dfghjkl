
"use strict";

/* =====================================
   MATERIALMATCH - APPLICATION DATABASE
   ===================================== */

const boardChecks =
  "On a finished test board, measure bending strength and thickness swelling.";

const applications = {

  rice: [
    {
      title: "Thermal Insulation Composite",
      category: "THERMAL MATERIALS",
      evidence:
        "Researchers tested rice straw with natural binders. Fiber size and binder proportion affected thermal conductivity in their formulations.",
      tests:
        "Measure thermal conductivity and moisture behavior of a finished sample. Assess fire performance before considering building use.",
      source: "https://hal.science/hal-04047203v1"
    },

    {
      title: "Fiber Additive for Concrete Research",
      category: "CONCRETE RESEARCH",
      evidence:
        "A study tested rice straw fibers in concrete and observed lower compressive strength than the reference mix. This is a lab research candidate, not a structural recommendation.",
      tests:
        "A qualified lab would need to compare workability and compressive strength with a fiber-free control.",
      source: "https://www.mdpi.com/2079-6439/13/3/28"
    }
  ],

  wood: [
    {
      title: "Particleboard",
      category: "COMPOSITE PANELS",
      evidence:
        "A study made boards from teak sawdust and evaluated how a formulation change affected water absorption and swelling. It does not establish results for other wood types.",
      tests:
        "Identify the wood and confirm whether it is untreated before proceeding. " +
        boardChecks,
      source:
        "https://www.woodj.org/archive/view_article?pid=wood-52-5-438"
    }
  ],

  bagasse: [
    {
      title: "Particleboard",
      category: "COMPOSITE PANELS",
      evidence:
        "Researchers produced bagasse boards, but their specimens did not meet all the mechanical benchmarks used in the study.",
      tests: boardChecks,
      source: "https://pubmed.ncbi.nlm.nih.gov/34669133/"
    }
  ],

  wheat: [
    {
      title: "Bio-based Panels",
      category: "BIO-BASED MATERIALS",
      evidence:
        "Researchers tested panels containing wheat straw, including configurations that combine straw with other materials.",
      tests: boardChecks,
      source: "https://doi.org/10.1007/s43939-026-00594-7"
    }
  ],

  peanut: [
    {
      title: "Particleboard with Wood Particles",
      category: "COMPOSITE PANELS",
      evidence:
        "A study tested peanut shells mixed with pine particles. Changing the shell proportion affected bonding and other board properties.",
      tests: boardChecks,
      source:
        "https://qa1.scielo.br/j/floram/a/rVvSWXyKx97WnB6tQ5BMMKR/"
    }
  ],

  corn: [
    {
      title: "Particleboard",
      category: "COMPOSITE PANELS",
      evidence:
        "Researchers made boards from corn stalk particles and tested their physical, mechanical, and fire performance under specific formulations.",
      tests: boardChecks,
      source:
        "https://minerva-access.unimelb.edu.au/items/c7bc2620-bf12-4113-8af7-1fc817e387c0"
    }
  ]

};


/* =====================================
   MATERIAL NAMES
   ===================================== */

const materialNames = {
  rice: "Rice Straw",
  wood: "Wood Sawdust",
  bagasse: "Sugarcane Bagasse",
  wheat: "Wheat Straw",
  peanut: "Peanut Shells",
  corn: "Corn Stalks"
};


/* =====================================
   HTML ELEMENTS
   ===================================== */

const form = document.querySelector("#sample-form");

const result = document.querySelector("#result");

const status = document.querySelector("#status");

const placeholder = document.querySelector("#placeholder");

const material = document.querySelector("#material");

const quantity = document.querySelector("#quantity");

const moisture = document.querySelector("#moisture");

const density = document.querySelector("#density");

const size = document.querySelector("#size");

const format = new Intl.NumberFormat("en", {
  maximumSignificantDigits: 6
});


/* =====================================
   SAFE ELEMENT CREATION
   ===================================== */

function addText(parent, tag, text) {

  const element = document.createElement(tag);

  element.textContent = text;

  parent.append(element);

  return element;
}


/* =====================================
   CLEAR PREVIOUS RESULTS
   ===================================== */

function clearReport(message = "") {

  result.replaceChildren();

  status.textContent = message;

  placeholder.hidden = false;

  if (message) {
    placeholder.hidden = true;
  }

}


/* =====================================
   MATERIAL SELECTION CARDS
   ===================================== */

const materialButtons =
  document.querySelectorAll(".select-material");

function selectMaterial(value) {

  if (!materialNames[value]) return;

  material.value = value;

  materialButtons.forEach(button => {

    const selected =
      button.dataset.material === value;

    button.classList.toggle("selected", selected);

    button.setAttribute(
      "aria-pressed",
      String(selected)
    );

    button.innerHTML = selected
      ? 'Selected <span>✓</span>'
      : 'Select Material <span>↗</span>';

  });

  clearReport("Material selected. Enter your sample details to continue.");

  document.querySelector("#analyze").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });

}


materialButtons.forEach(button => {

  button.setAttribute("aria-pressed", "false");

  button.addEventListener("click", () => {

    selectMaterial(button.dataset.material);

  });

});


material.addEventListener("change", () => {

  materialButtons.forEach(button => {

    const selected =
      button.dataset.material === material.value;

    button.classList.toggle("selected", selected);

    button.setAttribute(
      "aria-pressed",
      String(selected)
    );

    button.innerHTML = selected
      ? 'Selected <span>✓</span>'
      : 'Select Material <span>↗</span>';

  });

});


/* =====================================
   FORM INPUT CHANGES
   ===================================== */

form.addEventListener("input", () => {

  if (result.childElementCount) {

    clearReport(
      "Sample details changed. Analyze again to update the report."
    );

  }

});


/* =====================================
   FORM SUBMISSION
   ===================================== */

form.addEventListener("submit", event => {

  event.preventDefault();

  result.replaceChildren();

  placeholder.hidden = true;

  status.textContent = "";

  const fields = [

    [quantity, "As-received mass", "kg"],

    [moisture, "Wet-basis moisture", "%"],

    [density, "Loose bulk density", "kg/m³"],

    [size, "Typical fiber or particle size", "mm"]

  ];


  /* CHECK REQUIRED MATERIAL */

  if (!material.value || !applications[material.value]) {

    status.textContent = "Please select a valid waste material.";

    placeholder.hidden = false;

    material.focus();

    return;

  }


  /* CHECK MEASUREMENTS */

  const invalid = fields.find(([input]) => {

    if (input.value === "") return false;

    const value = input.valueAsNumber;

    if (!Number.isFinite(value)) return true;

    if (input === moisture) {

      return value < 0 || value >= 100;

    }

    return value <= 0;

  });


  if (invalid) {

    const [input, label] = invalid;

    status.textContent =
      input === moisture
        ? "Moisture must be at least 0% and below 100% for this calculation."
        : `${label} must be greater than zero.`;

    input.focus();

    return;

  }


  /* CHECK REQUIRED QUANTITY */

  if (
    quantity.value === "" ||
    !Number.isFinite(quantity.valueAsNumber) ||
    quantity.valueAsNumber <= 0
  ) {

    status.textContent =
      "Please enter a valid available mass greater than zero.";

    quantity.focus();

    return;

  }


  /* GET MATERIAL DATA */

  const candidates = applications[material.value];

  const materialName = materialNames[material.value];

  const mass = quantity.valueAsNumber;


  status.textContent =
    `${materialName}: ${candidates.length} documented research ${
      candidates.length === 1 ? "candidate" : "candidates"
    }. No suitability rating is available.`;


  /* SAMPLE MEASUREMENTS */

  const known = fields.filter(
    ([input]) => input.value !== ""
  );

  const missing = fields.filter(
    ([input]) => input.value === ""
  );


  const summary = document.createElement("div");

  summary.className = "result-summary";


  addText(summary, "h3", "Sample Measurements");


  const measurementList =
    document.createElement("div");

  measurementList.className = "measurement-list";

  summary.append(measurementList);


  for (const [input, label, unit] of known) {

    const item = document.createElement("div");

    item.className = "measurement-item";

    addText(item, "span", label);

    addText(
      item,
      "strong",
      `${format.format(input.valueAsNumber)} ${unit}`
    );

    measurementList.append(item);

  }


  /* DRY MASS CALCULATION */

  if (moisture.value !== "") {

    const moistureValue = moisture.valueAsNumber;

    const dryMass =
      mass * ((100 - moistureValue) / 100);

    const item = document.createElement("div");

    item.className = "measurement-item";

    addText(item, "span", "Estimated dry mass");

    addText(
      item,
      "strong",
      `${format.format(dryMass)} kg`
    );

    measurementList.append(item);

  }


  result.append(summary);


  /* MISSING MEASUREMENTS */

  const missingNote = document.createElement("p");

  missingNote.className = "missing-note";

  missingNote.textContent = missing.length
    ? "Still to measure: " +
      missing.map(([, label]) => label).join(", ") + "."
    : "All listed sample measurements were supplied. Finished-product testing is still needed.";

  result.append(missingNote);


  /* RESEARCH CANDIDATES */

  for (const candidate of candidates) {

    const card = document.createElement("article");

    card.className = "candidate";


    addText(
      card,
      "span",
      candidate.category
    ).className = "candidate-tag";


    addText(
      card,
      "h3",
      candidate.title
    );


    addText(
      card,
      "p",
      candidate.evidence
    );


    const testParagraph = document.createElement("p");

    const testLabel = document.createElement("strong");

    testLabel.textContent = "Next checks: ";

    testParagraph.append(testLabel);

    testParagraph.append(
      document.createTextNode(candidate.tests)
    );

    card.append(testParagraph);


    const source = addText(
      card,
      "a",
      "Read Research Source ↗"
    );

    source.className = "study-link";

    source.href = candidate.source;

    source.target = "_blank";

    source.rel = "noopener noreferrer";


    result.append(card);

  }


  /* SCIENTIFIC DISCLAIMER */

  const disclaimer = document.createElement("div");

  disclaimer.className = "report-disclaimer";

  addText(
    disclaimer,
    "strong",
    "Important scientific note"
  );

  addText(
    disclaimer,
    "p",
    "These are research applications, not verified recommendations for your sample. Study results depend on material properties, formulation, and manufacturing conditions. The prototype does not predict finished-product performance."
  );

  result.append(disclaimer);


  /* MOVE VIEW TO REPORT */

  document.querySelector(".report-panel").scrollIntoView({

    behavior: "smooth",

    block: "start"

  });

});


/* =====================================
   INITIAL STATE
   ===================================== */

placeholder.hidden = false;

status.textContent = "";

