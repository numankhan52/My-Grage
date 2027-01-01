"use strict";

/* MY GARAGE 4.0 - PREMIUM CARE DASHBOARD */

const careTiles35=[
  ["Car Wash","Car Wash","Wash"],
  ["Interior Care","Interior Care","Interior"],
  ["Exterior Care","Exterior Care","Exterior"],
  ["Detailing Products & Accessories",
   "Detailing Products & Accessories","Shopping"],
  ["Ceramic Coating","Ceramic Coating","Ceramic"],
  ["Glass Care","Glass Coating","Glass"]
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

  return `
    <div id="careRoutineFields" hidden>

      <h3 class="icon-label">

        ${garageIcon("Check",21)}
        Activities completed

      </h3>

      <small>Select all that apply</small>

      <div id="careActivityOptions"></div>

    </div>
  `;
}

function renderCareActivities(
  category,selected=[]
){

  const box=$("careActivityOptions");

  if(!box)return;

  const activities=
    careActivities35[category]||[];

  box.innerHTML=activities.map(name=>`

    <label style="
      display:flex;
      align-items:center;
      gap:13px;
      padding:14px 0;
      border-bottom:1px solid var(--border);
      font-size:15px">

      <input type="checkbox"
        name="careActivity"
        value="${esc(name)}"
        ${selected.includes(name)
          ?"checked":""}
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

  const isRoutine=
    !!careActivities35[category];

  box.hidden=!isRoutine;

  if(isRoutine &&
     options.dataset.category!==category){

    const selected=
      editing &&
      editing.category===category &&
      Array.isArray(editing.activities)
        ?editing.activities:[];

    renderCareActivities(
      category,selected
    );
  }

  box.querySelectorAll("input")
    .forEach(input=>{

      input.disabled=!isRoutine;

    });

  if(!isRoutine)return;

  ["custom","product","parts",
   "months","interval"].forEach(name=>{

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

function careActivityDetails(r){

  if(!Array.isArray(r.activities)||
     !r.activities.length)return "";

  return `

    <div style="margin:15px 0">

      <strong>Activities completed</strong>

      ${r.activities.map(name=>`

        <div class="premium-line icon-label green">

          ${garageIcon("Check",18)}

          <span>${esc(name)}</span>

        </div>

      `).join("")}

    </div>
  `;
}

function careIndividualTracking(category,a){

  const activities=careActivities35[category];

  if(!activities)return "";

  return `

    <details class="card"
      style="border:1px solid var(--border)">

      <summary class="premium-row">

        <strong>
          Individual activity tracking
        </strong>

        <span class="chevron">

          ${garageIcon("Chevron",18)}

        </span>

      </summary>

      ${activities.map(name=>{

        const last=a.find(r=>
          Array.isArray(r.activities)&&
          r.activities.includes(name)
        );

        return `

          <div class="premium-line">

            <div class="premium-row">

              <strong>${esc(name)}</strong>

              ${last?`

                <span class="status-badge badge-neutral">
                  ${dashboardElapsed(last.date)}
                </span>

              `:""}

            </div>

            <p><small>

              ${last?
                dashboardDate(last.date):
                "Not logged"}

            </small></p>

          </div>
        `;

      }).join("")}

    </details>
  `;
}

function careCoatingStatus(category,last){

  if(!last||
     !["Ceramic Coating","Glass Care"]
       .includes(careCategoryKey(category))){

    return "";
  }

  const date=last.months
    ?addMonths(last.date,last.months):"";

  const km=last.interval
    ?Number(last.km)+Number(last.interval):"";

  return `

    <div style="margin:10px 0">

      ${premiumBadge(date,km)}

      ${date?`

        <p><small>

          Next application:
          ${dashboardDate(date)}

        </small></p>

      `:""}

      ${km!==""?`

        <p><small>

          At ${Number(km).toLocaleString()} km

        </small></p>

      `:""}

    </div>
  `;
}

function careLatestDetails(category,last){

  if(!last)return "<p>No records yet.</p>";

  if(category==="Car Wash"){

    return `

      ${last.prewash?`

        <div class="premium-line">

          <small>Pre-wash product</small>

          <p>${esc(last.prewash)}</p>

        </div>

      `:""}

      ${last.shampoo?`

        <div class="premium-line">

          <small>Shampoo used</small>

          <p>${esc(last.shampoo)}</p>

        </div>

      `:""}
    `;
  }

  if(category==="Detailing Products & Accessories"){

    const p=last.purchase;

    return `

      ${p?.retailer?`

        <p>${esc(p.retailer)}</p>

      `:""}

      ${p?.items?`

        <p><small>

          ${p.items.length} product entries

        </small></p>

      `:""}
    `;
  }

  if(careActivities35[category]){

    return careActivityDetails(last);
  }

  return `

    ${last.product?`

      <p>${esc(last.product)}</p>

    `:""}

    ${careCoatingStatus(category,last)}

  `;
}

function careHistory35(category,a){

  if(!a.length){

    return `
      <p class="muted">
        No history recorded yet.
      </p>
    `;
  }

  return a.map(r=>`

    <details style="
      margin:12px 0;
      border:1px solid var(--border);
      border-radius:14px;
      padding:13px">

      <summary>

        <div class="premium-row">

          <strong>

            ${dashboardDate(r.date)}

          </strong>

          <span class="chevron">

            ${garageIcon("Chevron",18)}

          </span>

        </div>

        ${Array.isArray(r.activities)?`

          <p><small>

            ${r.activities.length}
            activities completed

          </small></p>

        `:""}

        ${r.purchase?`

          <p><small>

            ${r.purchase.items?.length||0}
            product entries

          </small></p>

        `:""}

        ${r.product?`

          <p><small>${esc(r.product)}</small></p>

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

  return `

    <details class="card"
      data-caretile="${esc(key)}"
      ${careExpanded.has(key)?"open":""}>

      <summary>

        <div class="premium-row">

          <div class="icon-label">

            <span style="color:var(--blue)">

              ${garageIcon(icon,26)}

            </span>

            <strong style="font-size:17px">

              ${esc(label)}

            </strong>

          </div>

          <span class="chevron">

            ${garageIcon("Chevron",18)}

          </span>

        </div>

        <div class="premium-row"
          style="margin-top:14px">

          <small>

            ${last?
              (isPurchase?"Last purchase: ":
                "Last completed: ")+
              dashboardDate(last.date):
              "No records yet"}

          </small>

          <span class="status-badge badge-neutral">

            ${a.length} records

          </span>

        </div>

        ${last?`

          <p><small>

            ${dashboardElapsed(last.date)}

          </small></p>

        `:""}

        ${last&&
          ["Ceramic Coating","Glass Care"]
          .includes(key)?`

          ${careCoatingStatus(key,last)}

        `:""}

      </summary>

      <div style="
        border-top:1px solid var(--border);
        margin-top:15px;
        padding-top:15px">

        ${last?`

          <h3>

            ${isPurchase?
              "Latest purchase":"Latest routine"}

          </h3>

          ${careLatestDetails(key,last)}

        `:""}

        ${isPurchase?`

          <div class="premium-line premium-row">

            <small>Total recorded purchases</small>

            <strong>

              ${money(expenseTotal(a))}

            </strong>

          </div>

        `:""}

        <button type="button"
          class="primary"
          data-careadd="${esc(key)}">

          ${garageIcon("Plus",20)}

          ${isPurchase?
            "Add purchase":"Add record"}

        </button>

        ${careIndividualTracking(key,a)}

        <h3 style="margin-top:24px">

          ${isPurchase?
            "Purchase history":"Routine history"}

        </h3>

        <label>

          Search history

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

    </details>
  `;
}

function carePage35(){

  if(!vehicle())return `

    <div class="card">

      <h2>Exterior and Interior Care</h2>

      <p>Add or restore a vehicle first.</p>

      <button data-tab="Garage">
        Open Garage
      </button>

    </div>
  `;

  return `

    <h1>Exterior &amp; Interior Care</h1>

    <p class="muted">

      Cleaning, detailing,
      protection and product purchases.

    </p>

    <button type="button"
      class="primary"
      data-careadd="Car Wash">

      ${garageIcon("Plus",22)}

      Add care record

    </button>

    ${careFormVisible||
      editing?.type==="Care"?`

      <div id="careEditor">

        ${recordForm("Care")}

        <button type="button"
          class="secondary primary"
          id="closeCareForm">

          ${garageIcon("Close",19)}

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

  if(!tile.isConnected||
     !tile.dataset?.caretile)return;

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

    tab="Care";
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

  const query=input.value
    .trim().toLowerCase();

  Array.from(history.children)
    .forEach(item=>{

      item.hidden=!item.textContent
        .toLowerCase().includes(query);

    });
});

// End of care.js
