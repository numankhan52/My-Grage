"use strict";

const careTiles35=[
  ["Car Wash","Car Wash","🫧"],
  ["Interior Care","Interior Care","🧹"],
  ["Exterior Care","Exterior Care","🚘"],
  ["Detailing Products & Accessories",
   "Detailing Products & Accessories","🛍️"],
  ["Ceramic Coating","Ceramic Coating","✨"],
  ["Glass Care","Glass Coating","💧"]
];

const careActivities35={
  "Interior Care":[
    "Vacuuming",
    "Dashboard and trim cleaning",
    "Leather cleaning",
    "Leather conditioning",
    "Carpet and upholstery cleaning",
    "Interior glass cleaning",
    "Other"
  ],
  "Exterior Care":[
    "Drying aid application",
    "Ceramic detailer application",
    "Wheel cleaning",
    "Tire dressing",
    "Exterior trim protection",
    "Paint decontamination",
    "Other"
  ]
};

let careFormVisible=false;
let careSelectedCategory="Car Wash";
let careExpanded=new Set();

function careCategoryKey(category){
  return category==="Glass Coating"
    ?"Glass Care":category;
}

function careCategoryLabel(category){
  return careCategoryKey(category)==="Glass Care"
    ?"Glass Coating":category;
}

function careRecords35(category){
  return sorted(records().filter(r=>
    r.type==="Care" &&
    careCategoryKey(r.category)===
    careCategoryKey(category)
  ));
}

function careRoutineFields(r={}){
  const selected=Array.isArray(r.activities)
    ?r.activities:[];

  return `<div id="careRoutineFields" hidden>

    <h3>Activities completed</h3>
    <small>Select all that apply</small>

    <div id="careActivityOptions"
      data-selected="${esc(JSON.stringify(selected))}">
    </div>

  </div>`;
}

function renderCareActivities(category,selected=[]){
  const box=$("careActivityOptions");
  if(!box)return;

  const activities=careActivities35[category]||[];

  box.innerHTML=activities.map(name=>`
    <label style="
      display:flex;
      align-items:center;
      gap:12px;
      padding:13px 0;
      border-bottom:1px solid var(--border);
      font-size:15px">

      <input type="checkbox"
        name="careActivity"
        value="${esc(name)}"
        ${selected.includes(name)?"checked":""}
        style="
          width:23px;
          height:23px;
          margin:0;
          flex-shrink:0;
          accent-color:#1766ad">

      <span>${esc(name)}</span>
    </label>
  `).join("");

  box.dataset.category=category;
}

function selectedCareActivities(){
  const box=$("careActivityOptions");

  if(!box)return [];

  return Array.from(
    box.querySelectorAll("input:checked")
  ).map(input=>input.value);
}

function updateRoutineFields(){
  const f=$("recordForm");
  const box=$("careRoutineFields");
  const options=$("careActivityOptions");

  if(!f||!box||!options)return;

  const category=f.elements.category.value;
  const isRoutine=!!careActivities35[category];

  box.hidden=!isRoutine;

  if(isRoutine &&
     options.dataset.category!==category){

    let selected=[];

    if(editing &&
       editing.category===category &&
       Array.isArray(editing.activities)){
      selected=editing.activities;
    }

    renderCareActivities(category,selected);
  }

  box.querySelectorAll("input").forEach(input=>{
    input.disabled=!isRoutine;
  });

  if(!isRoutine)return;

  ["custom","product","parts","months","interval"]
    .forEach(name=>{
      const input=f.elements[name];

      if(input){
        const label=input.closest("label");

        if(label)label.hidden=true;

        input.disabled=true;
      }
    });

  const labour=f.elements.labour;

  if(labour){
    const label=labour.closest("label");

    if(label){
      label.hidden=false;

      if(label.firstChild){
        label.firstChild.textContent=
          "Additional cost (CAD, optional)";
      }
    }

    labour.disabled=false;
  }
}

function careIndividualTracking(category,a){
  const activities=careActivities35[category];

  if(!activities)return "";

  return `<details class="card">
    <summary style="cursor:pointer">
      <strong>Individual activity tracking</strong>
    </summary>

    ${activities.map(name=>{
      const last=a.find(r=>
        Array.isArray(r.activities) &&
        r.activities.includes(name)
      );

      return `<div style="
        padding:12px 0;
        border-bottom:1px solid var(--border)">

        <strong>${esc(name)}</strong>

        <p><small>
          ${last?
            dashboardDate(last.date)+" · "+
            dashboardElapsed(last.date):
            "Not logged"}
        </small></p>
      </div>`;
    }).join("")}
  </details>`;
}

function careActivityDetails(r){
  if(!Array.isArray(r.activities)||
     !r.activities.length)return "";

  return `<div style="margin:15px 0">
    <strong>Activities completed</strong>

    ${r.activities.map(name=>`
      <p class="green">✓ ${esc(name)}</p>
    `).join("")}
  </div>`;
}

function careLatestDetails(category,last){
  if(!last)return "<p>No records yet.</p>";

  if(category==="Car Wash"){
    return `
      ${last.prewash?`
        <p>Pre-wash: ${esc(last.prewash)}</p>
      `:""}

      ${last.shampoo?`
        <p>Shampoo: ${esc(last.shampoo)}</p>
      `:""}`;
  }

  if(category==="Detailing Products & Accessories"){
    const p=last.purchase;

    return `
      ${p?.retailer?`
        <p>${esc(p.retailer)}</p>
      `:""}

      ${p?.items?`
        <p>${p.items.length} product entries</p>
      `:""}`;
  }

  if(careActivities35[category]){
    return careActivityDetails(last);
  }

  return `
    ${last.product?`
      <p>${esc(last.product)}</p>
    `:""}

    ${last.months?`
      <p>Next application:
        ${dashboardDate(
          addMonths(last.date,last.months)
        )}
      </p>
    `:""}`;
}

function careHistory35(category,a){
  if(!a.length){
    return "<p>No history recorded yet.</p>";
  }

  return a.map(r=>`
    <details style="
      margin:12px 0;
      border:1px solid var(--border);
      border-radius:12px;
      padding:12px">

      <summary style="cursor:pointer">
        <strong>${dashboardDate(r.date)}</strong>

        ${Array.isArray(r.activities)?`
          · ${r.activities.length} activities
        `:""}

        ${r.purchase?`
          · ${r.purchase.items?.length||0} products
        `:""}
      </summary>

      ${recordCard(r)}
    </details>
  `).join("");
}

function careTile35(key,label,icon){
  const a=careRecords35(key);
  const last=a[0];

  const isPurchase=
    key==="Detailing Products & Accessories";

  return `<details class="card"
    data-caretile="${esc(key)}"
    ${careExpanded.has(key)?"open":""}>

    <summary style="cursor:pointer">

      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:10px">

        <strong style="font-size:17px">
          ${icon} ${esc(label)}
        </strong>

        <small style="white-space:nowrap">
          ${a.length} records
        </small>
      </div>

      <p>
        ${last?
          (isPurchase?"Last purchase: ":
            "Last completed: ")+
          dashboardDate(last.date):
          "No records yet"}
      </p>

      ${last?`
        <small>${dashboardElapsed(last.date)}</small>
      `:""}

    </summary>

    <div style="margin-top:18px">

      ${last?`
        <h3>${isPurchase?
          "Latest purchase":"Latest routine"}
        </h3>
        ${careLatestDetails(key,last)}
      `:""}

      ${isPurchase?`
        <p><strong>Total spent:
          ${money(expenseTotal(a))}
        </strong></p>
      `:""}

      <button type="button"
        class="primary"
        data-careadd="${esc(key)}">
        ${isPurchase?"+ Add purchase":"+ Add record"}
      </button>

      ${careIndividualTracking(key,a)}

      <h3>${isPurchase?
        "Purchase history":"Routine history"}
      </h3>

      <label>Search history
        <input type="search"
          data-caresearch="${esc(key)}"
          placeholder="${isPurchase?
            "Product, brand or retailer":
            "Search care records"}">
      </label>

      <div data-carehistory="${esc(key)}">
        ${careHistory35(key,a)}
      </div>

    </div>
  </details>`;
}

function carePage35(){
  if(!vehicle())return `
    <div class="card">
      Add or restore a vehicle first.
      <button data-tab="Garage">Open Garage</button>
    </div>`;

  return `
    <h2>Exterior and Interior Care</h2>

    <div class="card">
      <small>
        Select a category to view its history
        or add a new routine.
      </small>

      <button type="button"
        class="primary"
        data-careadd="Car Wash">
        + Add care record
      </button>
    </div>

    ${careFormVisible||editing?`
      <div id="careEditor">
        ${recordForm("Care")}

        <button type="button"
          class="secondary primary"
          id="closeCareForm">
          Close form
        </button>
      </div>
    `:""}

    ${careTiles35.map(([key,label,icon])=>
      careTile35(key,label,icon)
    ).join("")}
  `;
}

function prepareCareForm35(){
  if(tab!=="Care")return;

  const f=$("recordForm");

  if(!f)return;

  const category=careCategoryKey(
    editing?.category||careSelectedCategory
  );

  if(Array.from(f.elements.category.options)
    .some(o=>o.value===category)){
    f.elements.category.value=category;
  }

  updateCareFields();
}

document.addEventListener("toggle",e=>{
  const tile=e.target;

  if(!tile.dataset?.caretile)return;

  if(tile.open){
    careExpanded.add(tile.dataset.caretile);
  }else{
    careExpanded.delete(tile.dataset.caretile);
  }
},true);

document.addEventListener("click",e=>{
  const b=e.target.closest("button");

  if(!b)return;

  if(b.dataset.careadd){
    editing=null;
    careFormVisible=true;
    careSelectedCategory=b.dataset.careadd;

    careExpanded.add(careSelectedCategory);

    render();

    $("careEditor")?.scrollIntoView({
      behavior:"smooth",
      block:"start"
    });
  }

  if(b.id==="closeCareForm"){
    careFormVisible=false;
    editing=null;
    render();
  }
});

document.addEventListener("input",e=>{
  const input=e.target;

  if(!input.dataset.caresearch)return;

  const tile=input.closest("[data-caretile]");
  const history=tile?.querySelector(
    "[data-carehistory]"
  );

  if(!history)return;

  const query=input.value.toLowerCase();

  Array.from(history.children).forEach(item=>{
    item.hidden=!item.textContent
      .toLowerCase().includes(query);
  });
});

// End of care.js
