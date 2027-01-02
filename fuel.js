"use strict";

/* MY GARAGE 4.0 - PREMIUM FUEL DASHBOARD */

let fuelFormVisible=false;
let fuelSearch="";

function premiumFuelRecords(){

  return sorted(
    records().filter(r=>r.type==="Fuel")
  );
}

function premiumFuelIntervals(){

  const logs=premiumFuelRecords()
    .slice()
    .sort((a,b)=>
      Number(a.km)-Number(b.km)||
      a.date.localeCompare(b.date)
    );

  let baseline=null;
  let litres=0;
  let cost=0;

  const intervals=[];

  for(const r of logs){

    const km=Number(r.km);

    if(!Number.isFinite(km))continue;

    if(baseline!==null){

      litres+=Number(r.litres)||0;
      cost+=Number(r.cost)||0;
    }

    if(r.full==="Full"){

      if(baseline!==null&&
         km>baseline&&
         litres>0){

        const distance=km-baseline;

        intervals.push({
          date:r.date,
          km,
          distance,
          litres,
          cost,
          per100:litres/distance*100,
          kmPerL:distance/litres,
          perKm:litres/distance,
          costKm:cost/distance
        });
      }

      baseline=km;
      litres=0;
      cost=0;
    }
  }

  return intervals;
}

function premiumFuelSummary(){

  const a=premiumFuelRecords();
  const intervals=premiumFuelIntervals();

  const distance=intervals.reduce(
    (s,r)=>s+r.distance,0
  );

  const consumed=intervals.reduce(
    (s,r)=>s+r.litres,0
  );

  const consumedCost=intervals.reduce(
    (s,r)=>s+r.cost,0
  );

  const litres=a.reduce(
    (s,r)=>s+(Number(r.litres)||0),0
  );

  const known=a.filter(expenseKnown);

  const pricedLitres=known.reduce(
    (s,r)=>s+(Number(r.litres)||0),0
  );

  const purchasedCost=expenseTotal(known);

  return {

    count:a.length,

    litres,

    totalCost:purchasedCost,

    distance,

    per100:distance>0&&consumed>0
      ?consumed/distance*100:null,

    kmPerL:consumed>0
      ?distance/consumed:null,

    perKm:distance>0&&consumed>0
      ?consumed/distance:null,

    averagePrice:pricedLitres>0
      ?purchasedCost/pricedLitres:null,

    costKm:distance>0
      ?consumedCost/distance:null,

    latest:intervals.length
      ?intervals[intervals.length-1]:null,

    intervals
  };
}

function premiumFuelMetric(
  title,value,unit,icon
){

  return `
    <div class="card">

      <div class="icon-label">

        ${garageIcon(icon,19)}

        <small>${esc(title)}</small>

      </div>

      <div class="metric"
        style="font-size:25px">

        ${esc(value)}

      </div>

      <small>${esc(unit)}</small>

    </div>`;
}

function premiumFuelTiles(s){

  return `
    <div class="grid">

      ${premiumFuelMetric(
        "Average consumption",
        s.per100===null
          ?"—":s.per100.toFixed(2),
        "L/100 km",
        "Fuel"
      )}

      ${premiumFuelMetric(
        "Distance per litre",
        s.kmPerL===null
          ?"—":s.kmPerL.toFixed(2),
        "km/L",
        "Odometer"
      )}

      ${premiumFuelMetric(
        "Average fuel price",
        s.averagePrice===null
          ?"—":"$"+s.averagePrice.toFixed(3),
        "CAD/L",
        "Expenses"
      )}

      ${premiumFuelMetric(
        "Fuel cost per km",
        s.costKm===null
          ?"—":"$"+s.costKm.toFixed(3),
        "CAD/km",
        "Expenses"
      )}

    </div>`;
}

function premiumLatestFuel(s){

  const r=s.latest;

  if(!r)return `
    <div class="card">

      <h3>Latest fuel economy</h3>

      <p class="muted">
        Log at least two full tanks
        to calculate fuel economy.
      </p>

    </div>`;

  return `
    <div class="card">

      <div class="premium-row">

        <h3>Latest fuel economy</h3>

        <span class="status-badge badge-neutral">
          Full-tank interval
        </span>

      </div>

      <div class="metric">

        ${r.per100.toFixed(2)}
        <small>L/100 km</small>

      </div>

      <p>

        <strong>${r.kmPerL.toFixed(2)}</strong>
        km/L

      </p>

      <div class="premium-line premium-row">

        <span>Distance travelled</span>

        <strong>
          ${r.distance.toLocaleString()} km
        </strong>

      </div>

      <div class="premium-line premium-row">

        <span>Fuel consumed</span>

        <strong>
          ${r.litres.toFixed(2)} L
        </strong>

      </div>

      <div class="premium-line premium-row">

        <span>Fuel cost</span>

        <strong>${money(r.cost)}</strong>

      </div>

      <small>

        Interval ending ${dashboardDate(r.date)}

      </small>

    </div>`;
}

function premiumFuelChart(s){

  const a=s.intervals.slice(-8);

  if(!a.length)return `
    <div class="card">

      <h3>Fuel economy trend</h3>

      <p class="muted">

        Your fuel economy chart will appear
        once complete full-tank intervals
        are available.

      </p>

    </div>`;

  const max=Math.max(
    1,...a.map(r=>r.per100)
  );

  return `
    <div class="card">

      <div class="premium-row">

        <h3>Fuel economy trend</h3>

        <small>L/100 km</small>

      </div>

      <small>
        Last ${a.length} complete interval(s)
      </small>

      <div style="
        display:grid;
        grid-template-columns:
          repeat(${a.length},minmax(0,1fr));
        gap:7px;
        margin:24px 0 12px">

        ${a.map(r=>`

          <div style="
            min-width:0;
            text-align:center">

            <div style="
              height:135px;
              display:flex;
              flex-direction:column;
              justify-content:flex-end">

              <small style="
                font-size:10px">

                ${r.per100.toFixed(1)}

              </small>

              <div style="
                height:${r.per100/max*112}px;
                background:var(--blue);
                border-radius:6px 6px 0 0;
                margin:5px 2px 0">
              </div>

            </div>

            <small style="font-size:9px">

              ${esc(r.date.slice(5))}

            </small>

          </div>

        `).join("")}

      </div>

      <p class="muted">

        Lower L/100 km indicates
        better fuel economy.

      </p>

      <details>

        <summary class="premium-row">

          <strong>Interval details</strong>

          <span class="chevron">
            ${garageIcon("Chevron",17)}
          </span>

        </summary>

        ${a.slice().reverse().map(r=>`

          <div class="premium-line">

            <strong>
              ${dashboardDate(r.date)}
            </strong>

            <p>

              ${r.per100.toFixed(2)} L/100 km
              · ${r.kmPerL.toFixed(2)} km/L

            </p>

            <small>

              ${r.distance.toLocaleString()} km
              · ${r.litres.toFixed(2)} L

            </small>

          </div>

        `).join("")}

      </details>

    </div>`;
}

function premiumFuelRecord(r){

  return `

    <details class="card fuel-record">

      <summary>

        <div class="premium-row">

          <div class="icon-label">

            ${garageIcon("Fuel",23)}

            <strong>
              ${esc(r.station||"Fuel purchase")}
            </strong>

          </div>

          <span class="chevron">

            ${garageIcon("Chevron",18)}

          </span>

        </div>

        <p class="muted">

          ${dashboardDate(r.date)}
          · ${Number(r.km).toLocaleString()} km

        </p>

        <div class="premium-row">

          <div>

            <strong>

              ${Number(r.litres).toFixed(2)} L

            </strong>

            <small>

              · $${Number(r.price).toFixed(3)}/L

            </small>

          </div>

          <strong>

            ${expenseKnown(r)
              ?money(r.cost):
              "—"}

          </strong>

        </div>

        <p>

          <span class="status-badge
            ${r.full==="Full"
              ?"badge-success":
              "badge-neutral"}">

            ${r.full==="Full"
              ?"Full tank":
              "Partial tank"}

          </span>

        </p>

      </summary>

      <div style="
        border-top:1px solid var(--border);
        margin-top:12px;
        padding-top:12px">

        ${recordCard(r)}

      </div>

    </details>`;
}

function premiumFuelHistory(){

  const query=fuelSearch
    .trim().toLowerCase();

  const a=premiumFuelRecords()
    .filter(r=>{

      const text=[
        r.date,
        r.km,
        r.station,
        r.litres,
        r.price,
        r.full,
        r.notes
      ].map(v=>String(v??""))
        .join(" ")
        .toLowerCase();

      return !query||text.includes(query);
    });

  return a.map(
    premiumFuelRecord
  ).join("")||

    `<div class="card">

      <p class="muted">
        No matching fuel records.
      </p>

    </div>`;
}

function premiumFuelPage(){

  if(!vehicle())return `

    <div class="card">

      <h2>Fuel</h2>

      <p>Add or restore a vehicle first.</p>

      <button data-tab="Garage">
        Open Garage
      </button>

    </div>`;

  const s=premiumFuelSummary();

  return `

    <h1>Fuel overview</h1>

    <p class="muted">

      Fuel purchases, consumption
      and driving efficiency.

    </p>

    ${premiumFuelTiles(s)}

    <button type="button"
      id="openFuelForm"
      class="primary">

      ${garageIcon("Plus",22)}

      Log Fuel

    </button>

    ${fuelFormVisible||
      editing?.type==="Fuel"?`

      <div id="fuelEditor">

        ${recordForm("Fuel")}

        <button type="button"
          id="closeFuelForm"
          class="secondary primary">

          ${garageIcon("Close",19)}

          Close form

        </button>

      </div>

    `:""}

    ${premiumLatestFuel(s)}

    ${premiumFuelChart(s)}

    <div class="card">

      <h3>Lifetime fuel summary</h3>

      <div class="premium-line premium-row">

        <span>Fuel purchases</span>

        <strong>${s.count}</strong>

      </div>

      <div class="premium-line premium-row">

        <span>Total fuel purchased</span>

        <strong>
          ${s.litres.toFixed(2)} L
        </strong>

      </div>

      <div class="premium-line premium-row">

        <span>Total recorded cost</span>

        <strong>
          ${money(s.totalCost)}
        </strong>

      </div>

    </div>

    <h2 class="icon-label">

      ${garageIcon("Fuel",23)}

      Fuel purchase history

    </h2>

    <label>

      Search fuel records

      <input type="search"
        id="premiumFuelSearch"
        placeholder="Search date or gas station"
        value="${esc(fuelSearch)}">

    </label>

    <small>Most recent purchase date first</small>

    <div id="premiumFuelHistory">

      ${premiumFuelHistory()}

    </div>

  `;
}

function premiumFuelLiveCost(){

  const f=$("recordForm");

  if(tab!=="Fuel"||!f)return;

  const litres=f.elements.litres;
  const price=f.elements.price;

  if(!litres||!price)return;

  let box=$("premiumFuelLiveCost");

  if(!box){

    price.closest("label")
      .insertAdjacentHTML(
        "afterend",`

        <div id="premiumFuelLiveCost"
          class="card"
          style="
            border:1px solid var(--border)">

          <small>
            Calculated fuel purchase cost
          </small>

          <div class="metric"
            id="premiumFuelCostAmount">

            $0.00

          </div>

        </div>

      `
      );

    box=$("premiumFuelLiveCost");
  }

  const l=Number(litres.value);
  const p=Number(price.value);

  const cost=
    Number.isFinite(l)&&l>=0&&
    Number.isFinite(p)&&p>=0
    ?Math.round(l*p*100)/100:0;

  $("premiumFuelCostAmount").textContent=
    money(cost);
}

function openPremiumFuelForm(){

  tab="Fuel";
  editing=null;
  fuelFormVisible=true;

  render();

  premiumFuelLiveCost();

  $("fuelEditor")?.scrollIntoView({
    behavior:"smooth",
    block:"start"
  });
}

function closePremiumFuelForm(){

  fuelFormVisible=false;
  editing=null;

  render();
}

document.addEventListener("click",e=>{

  const b=e.target.closest("button");

  if(!b)return;

  if(b.id==="openFuelForm"){

    openPremiumFuelForm();
  }

  if(b.id==="closeFuelForm"){

    closePremiumFuelForm();
  }

});

document.addEventListener("input",e=>{

  if(e.target.id==="premiumFuelSearch"){

    fuelSearch=e.target.value;

    const history=$("premiumFuelHistory");

    if(history){

      history.innerHTML=
        premiumFuelHistory();
    }
  }

  if(tab==="Fuel"&&
     e.target.closest("#recordForm")&&
     ["litres","price"].includes(
       e.target.name
     )){

    premiumFuelLiveCost();
  }

});

// End of fuel.js
