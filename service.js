"use strict";

/* MY GARAGE 4.0 - PREMIUM SERVICE HISTORY */

let serviceFormVisible=false;
let serviceSearch="";
let serviceFilter="all";

function serviceMethodBadge(method){

  const value=method||"Not recorded";

  const style=
    value==="DIY"?"badge-success":
    value==="Professional"?"badge-neutral":
    "badge-neutral";

  return `
    <span class="status-badge ${style}">
      ${esc(value)}
    </span>
  `;
}

function premiumServiceRecords(){

  return sorted(
    records().filter(r=>
      r.type==="Maintenance"
    )
  );
}

function serviceSearchText(r){

  return [
    r.category,
    r.custom,
    r.date,
    r.km,
    r.method,
    r.product,
    r.part,
    r.fluid,
    r.store,
    r.tools,
    r.torque,
    r.notes
  ].map(v=>String(v??""))
    .join(" ")
    .toLowerCase();
}

function filteredServiceRecords(){

  const query=serviceSearch
    .trim()
    .toLowerCase();

  return premiumServiceRecords()
    .filter(r=>{

      if(serviceFilter==="DIY" &&
         r.method!=="DIY"){
        return false;
      }

      if(serviceFilter==="Professional" &&
         r.method!=="Professional"){
        return false;
      }

      if(serviceFilter==="unknown" &&
         r.method &&
         r.method!=="Not recorded"){
        return false;
      }

      return !query||
        serviceSearchText(r).includes(query);

    });
}

function premiumServiceRecord(r){

  const name=r.custom||r.category||
    "Maintenance";

  const knownCost=expenseKnown(r);

  return `
    <details class="card service-record">

      <summary>

        <div class="premium-row">

          <strong style="font-size:17px">

            ${esc(name)}

          </strong>

          <span class="chevron">

            ${garageIcon("Chevron",18)}

          </span>

        </div>

        <p class="muted">

          ${dashboardDate(r.date)}
          · ${Number(r.km).toLocaleString()} km

        </p>

        <div class="premium-row">

          ${serviceMethodBadge(r.method)}

          <strong>

            ${knownCost
              ?money(r.cost):
              "Cost not recorded"}

          </strong>

        </div>

      </summary>

      <div style="
        border-top:1px solid var(--border);
        margin-top:15px;
        padding-top:15px">

        ${recordCard(r)}

      </div>

    </details>
  `;
}

function premiumServiceSummary(a){

  const latest=a[0];

  return `

    <div class="grid">

      <div class="card">

        <small>
          ${garageIcon("Maintenance",18)}
          Service records
        </small>

        <div class="metric">

          ${a.length}

        </div>

        <small>Recorded maintenance</small>

      </div>

      <div class="card">

        <small>
          ${garageIcon("Calendar",18)}
          Last service
        </small>

        <p style="
          font-size:19px;
          font-weight:600">

          ${latest
            ?dashboardDate(latest.date):
            "Not recorded"}

        </p>

        <small>

          ${latest
            ?esc(
              latest.custom||
              latest.category
             ):
            "No service history"}

        </small>

      </div>

    </div>
  `;
}

function premiumServiceHistory(){

  const a=filteredServiceRecords();

  return a.map(
    premiumServiceRecord
  ).join("")||

    `<div class="card">

      <p class="muted">
        No matching maintenance records.
      </p>

    </div>`;
}

function premiumServicePage(){

  if(!vehicle())return `

    <div class="card">

      <h2>Service history</h2>

      <p>Add or restore a vehicle first.</p>

      <button data-tab="Garage">
        Open Garage
      </button>

    </div>`;

  const a=premiumServiceRecords();

  return `

    <h1>Service history</h1>

    <p class="muted">
      Mechanical maintenance,
      repairs and DIY servicing.
    </p>

    ${premiumServiceSummary(a)}

    <button type="button"
      id="openServiceForm"
      class="primary">

      ${garageIcon("Plus",22)}

      Add Service

    </button>

    ${serviceFormVisible||
      editing?.type==="Maintenance"?`

      <div id="serviceEditor">

        ${recordForm("Maintenance")}

        <button type="button"
          id="closeServiceForm"
          class="secondary primary">

          ${garageIcon("Close",19)}

          Close form

        </button>

      </div>

    `:""}

    <h2 class="icon-label">

      ${garageIcon("Maintenance",23)}

      Maintenance records

    </h2>

    <label>

      Search maintenance history

      <input type="search"
        id="premiumServiceSearch"
        placeholder="Search service, part or product"
        value="${esc(serviceSearch)}">

    </label>

    <label>

      Service type

      <select id="premiumServiceFilter">

        <option value="all"
          ${serviceFilter==="all"
            ?"selected":""}>

          All services

        </option>

        <option value="DIY"
          ${serviceFilter==="DIY"
            ?"selected":""}>

          DIY

        </option>

        <option value="Professional"
          ${serviceFilter==="Professional"
            ?"selected":""}>

          Professional

        </option>

        <option value="unknown"
          ${serviceFilter==="unknown"
            ?"selected":""}>

          Not recorded

        </option>

      </select>

    </label>

    <p class="muted">

      Most recent service date first

    </p>

    <div id="premiumServiceHistory">

      ${premiumServiceHistory()}

    </div>

  `;
}

function openPremiumServiceForm(){

  tab="Maintenance";
  editing=null;
  serviceFormVisible=true;

  render();

  $("serviceEditor")?.scrollIntoView({
    behavior:"smooth",
    block:"start"
  });
}

function closePremiumServiceForm(){

  serviceFormVisible=false;
  editing=null;

  render();
}

document.addEventListener("click",e=>{

  const b=e.target.closest("button");

  if(!b)return;

  if(b.id==="openServiceForm"){

    openPremiumServiceForm();

  }

  if(b.id==="closeServiceForm"){

    closePremiumServiceForm();

  }

});

document.addEventListener("input",e=>{

  if(e.target.id==="premiumServiceSearch"){

    serviceSearch=e.target.value;

    const history=$("premiumServiceHistory");

    if(history){

      history.innerHTML=
        premiumServiceHistory();

    }
  }

});

document.addEventListener("change",e=>{

  if(e.target.id==="premiumServiceFilter"){

    serviceFilter=e.target.value;

    const history=$("premiumServiceHistory");

    if(history){

      history.innerHTML=
        premiumServiceHistory();

    }
  }

});

// End of service.js
