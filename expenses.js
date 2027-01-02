"use strict";

let expensePeriod="all";
let expenseFrom="";
let expenseTo="";
let expenseYear=null;
let expenseChartVehicle=null;

const expenseGroups=[
  ["Maintenance","Maintenance Expenses","#60a5fa"],
  ["Care","Car Care Expenses","#2dd4bf"],
  ["Fuel","Fuel Expenses","#fbbf24"]
];

function expenseKnown(r){
  return r.cost!==null &&
    r.cost!==undefined &&
    r.cost!=="" &&
    Number.isFinite(Number(r.cost));
}

function expenseTotal(a){
  return a.reduce((s,r)=>
    s+(expenseKnown(r)?Number(r.cost):0),0);
}

function expenseFiltered(){
  const now=new Date();
  const year=String(now.getFullYear());
  const month=today().slice(0,7);

  const previous=new Date(
    now.getFullYear(),now.getMonth()-1,1
  );

  const lastMonth=
    previous.getFullYear()+"-"+
    String(previous.getMonth()+1).padStart(2,"0");

  return sorted(records()).filter(r=>{
    switch(expensePeriod){
      case "month":
        return r.date.startsWith(month);
      case "lastmonth":
        return r.date.startsWith(lastMonth);
      case "year":
        return r.date.startsWith(year);
      case "lastyear":
        return r.date.startsWith(
          String(now.getFullYear()-1)
        );
      case "custom":
        return expenseFrom&&expenseTo&&
          expenseFrom<=expenseTo&&
          r.date>=expenseFrom&&r.date<=expenseTo;
      default:
        return true;
    }
  });
}

function expenseRow(label,value){
  return `<div style="display:flex;
    justify-content:space-between;
    align-items:center;gap:12px;
    padding:10px 0;
    border-bottom:1px solid var(--border)">
    <span>${esc(label)}</span>
    <strong>${esc(value)}</strong>
  </div>`;
}

function expenseCategory(r){
  if(r.category==="Glass Care")
    return "Glass Coating";

  return r.custom||r.category||
    (r.type==="Fuel"?"Fuel purchase":r.type);
}

function expenseFuelStats(a){
  const logs=records().filter(r=>r.type==="Fuel")
    .sort((x,y)=>Number(x.km)-Number(y.km)||
      x.date.localeCompare(y.date));

  const selected=new Set(a.map(r=>r.id));

  let baseline=null,litres=0,cost=0;
  let distance=0,used=0,spent=0;

  for(const r of logs){
    if(baseline!==null){
      litres+=Number(r.litres)||0;
      cost+=Number(r.cost)||0;
    }

    if(r.full==="Full"){
      if(baseline!==null&&
         Number(r.km)>baseline&&
         selected.has(r.id)){
        distance+=Number(r.km)-baseline;
        used+=litres;
        spent+=cost;
      }

      baseline=Number(r.km);
      litres=0;
      cost=0;
    }
  }

  return distance>0&&used>0?{
    per100:used/distance*100,
    kmPerL:distance/used,
    perKm:used/distance,
    costKm:spent/distance
  }:null;
}

function expenseBreakdown(type,a){
  if(type==="Maintenance"){
    const names=[...new Set(
      a.map(expenseCategory)
    )];

    return `
      <h3>Maintenance breakdown</h3>

      ${names.map(name=>expenseRow(
        name,money(expenseTotal(
          a.filter(r=>expenseCategory(r)===name)
        ))
      )).join("")||"<p>No records in this period.</p>"}

      <h3 style="margin-top:20px">
        DIY vs. Professional
      </h3>

      ${["DIY","Professional","Not recorded"]
        .map(method=>expenseRow(
          method,money(expenseTotal(
            a.filter(r=>
              (r.method||"Not recorded")===method)
          ))
        )).join("")}`;
  }

  if(type==="Care"){
    const groups=[
      "Car Wash",
      "Interior Care",
      "Exterior Care",
      "Detailing Products & Accessories",
      "Ceramic Coating",
      "Glass Coating"
    ];

    return `<h3>Car care breakdown</h3>
      ${groups.map(name=>expenseRow(
        name,money(expenseTotal(
          a.filter(r=>
            (r.category==="Glass Care"
              ?"Glass Coating":r.category)===name)
        ))
      )).join("")}`;
  }

  const litres=a.reduce(
    (s,r)=>s+(Number(r.litres)||0),0
  );

  const priced=a.filter(expenseKnown);
  const pricedLitres=priced.reduce(
    (s,r)=>s+(Number(r.litres)||0),0
  );

  const e=expenseFuelStats(a);

  return `
    <h3>Fuel breakdown</h3>

    ${expenseRow("Fuel purchases",String(a.length))}

    ${expenseRow("Total fuel",
      litres.toFixed(2)+" L")}

    ${expenseRow("Average price per litre",
      pricedLitres>0?
        money(expenseTotal(priced)/pricedLitres):
        "—")}

    ${expenseRow("Average L/100 km",
      e?e.per100.toFixed(2):"—")}

    ${expenseRow("Average km/L",
      e?e.kmPerL.toFixed(2):"—")}

    ${expenseRow("Average L/km",
      e?e.perKm.toFixed(4):"—")}

    ${expenseRow("Fuel cost per km",
      e?money(e.costKm):"—")}

    <p><small>Fuel economy uses complete
      full-tank intervals ending within
      the selected period.</small></p>`;
}

function expenseTiles(a){

  const grand=expenseTotal(a);

  return expenseGroups.map(([type,title,color])=>{

    const rows=a.filter(r=>r.type===type);

    const amount=expenseTotal(rows);

    const missing=rows.filter(
      r=>!expenseKnown(r)
    ).length;

    const share=grand>0
      ?Math.min(100,Math.max(0,amount/grand*100))
      :0;

    return `

      <details class="card expense-tile">

        <summary>

          <div class="premium-row">

            <div class="icon-label">

              <span style="color:${color}">

                ${garageIcon(type,25)}

              </span>

              <strong style="font-size:17px">

                ${esc(title)}

              </strong>

            </div>

            <span class="chevron">

              ${garageIcon("Chevron",18)}

            </span>

          </div>

          <div class="metric"
            style="margin-top:18px">

            ${money(amount)}

          </div>

          <div class="progress-track">

            <div class="progress-fill"
              style="
                width:${share}%;
                background:${color}">

            </div>

          </div>

          <div class="premium-row">

            <small>

              ${share.toFixed(1)}%
              of recorded expenses

            </small>

            <span class="status-badge badge-neutral">

              ${rows.length} ${rows.length===1?"record":"records"}

            </span>

          </div>

        </summary>

        <div style="
          border-top:1px solid var(--border);
          margin-top:18px;
          padding-top:15px">

          ${expenseBreakdown(type,rows)}

          ${missing?`

            <p>

              <span class="status-badge badge-warning">

                ${missing} unrecorded cost(s)

              </span>

            </p>

          `:""}

        </div>

      </details>

    `;

  }).join("");
}

function expenseChart(){
  const months=[
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];

  const a=records();

const currentVehicle=vehicle()?.id;

if(expenseYear===null ||
   expenseChartVehicle!==currentVehicle){

  const recordedYears=a
    .filter(expenseKnown)
    .map(r=>Number(r.date.slice(0,4)))
    .filter(y=>Number.isInteger(y)&&y>1900);

  expenseYear=recordedYears.length
    ?Math.max(...recordedYears)
    :new Date().getFullYear();

  expenseChartVehicle=currentVehicle;
}
  const years=[...new Set([
    new Date().getFullYear(),
    expenseYear,
    ...a.map(r=>Number(r.date.slice(0,4)))
      .filter(Number.isFinite)
  ])].sort((a,b)=>b-a);

  const values=months.map((name,i)=>{
    const prefix=expenseYear+"-"+
      String(i+1).padStart(2,"0");

    const rows=a.filter(r=>
      r.date.startsWith(prefix)
    );

    const amounts=expenseGroups.map(([type])=>
      expenseTotal(rows.filter(r=>r.type===type))
    );

    return {
      name,amounts,
      total:amounts.reduce((s,n)=>s+n,0)
    };
  });

  const max=Math.max(1,...values.map(m=>m.total));

  return `
    <h2>Monthly spending</h2>

    <div class="card">

      <label>Chart year
        <select id="expenseChartYear">
          ${years.map(y=>`
            <option value="${y}"
              ${y===expenseYear?"selected":""}>
              ${y}
            </option>`
          ).join("")}
        </select>
      </label>

      <div style="display:grid;
        grid-template-columns:repeat(12,minmax(0,1fr));
        gap:4px;
        margin-top:20px">

        ${values.map(m=>`
          <div style="text-align:center;min-width:0">

            <div style="height:140px;
              display:flex;
              flex-direction:column;
              justify-content:flex-end"
              title="${m.name}: ${money(m.total)}">

              <div style="display:flex;
                flex-direction:column-reverse;
                border-radius:4px 4px 0 0;
                overflow:hidden">

                ${m.amounts.map((n,i)=>`
                  <div style="height:${Math.max(0,
                    n/max*125)}px;
                    background:${expenseGroups[i][2]}">
                  </div>`
                ).join("")}

              </div>
            </div>

            <small style="font-size:9px">
              ${m.name}
            </small>
          </div>`
        ).join("")}
      </div>

      <div style="
  display:flex;
  justify-content:center;
  flex-wrap:wrap;
  gap:15px;
  margin:16px 0">

  ${expenseGroups.map(([type,title,color])=>`
    <span style="
      display:inline-flex;
      align-items:center;
      gap:6px;
      font-size:12px;
      color:var(--muted)">

      <span style="
        width:9px;
        height:9px;
        border-radius:50%;
        background:${color}">
      </span>

      ${type==="Care"?"Car Care":type}

    </span>
  `).join("")}

</div>

      ${expenseRow("Annual recorded expenses",
        money(values.reduce((s,m)=>s+m.total,0)))}

      <details>
        <summary>Monthly totals</summary>
        ${values.map(m=>expenseRow(
          m.name,money(m.total)
        )).join("")}
      </details>
    </div>`;
}

function expenseHistory(a){

  return a.map(r=>`

    <details class="card expense-record">

      <summary>

        <div class="premium-row">

          <div class="icon-label">

            <span style="color:var(--blue)">

              ${garageIcon(r.type,22)}

            </span>

            <strong>

              ${esc(expenseCategory(r))}

            </strong>

          </div>

          <span class="chevron">

            ${garageIcon("Chevron",18)}

          </span>

        </div>

        <p class="muted">

          ${dashboardDate(r.date)}

          ·

          ${r.type==="Care"
            ?"Car Care":
            esc(r.type)}

        </p>

        <div class="premium-row">

          ${!expenseKnown(r)?`

            <span class="status-badge badge-warning">

              Cost not recorded

            </span>

          `:`

            <strong style="font-size:20px">

              ${money(r.cost)}

            </strong>

          `}

          ${r.method?`

            <span class="status-badge badge-neutral">

              ${esc(r.method)}

            </span>

          `:""}

        </div>

      </summary>

      <div style="
        border-top:1px solid var(--border);
        margin-top:15px;
        padding-top:15px">

        ${r.purchase?.retailer?`

          <p>

            <small>Purchased from</small>

          </p>

          <strong>

            ${esc(r.purchase.retailer)}

          </strong>

        `:""}

        ${purchaseDetails(r)}

        ${careActivityDetails(r)}

        ${r.notes?`

          <h3>Notes</h3>

          <p class="notes">

            ${esc(r.notes)}

          </p>

        `:""}

        ${photos(r.photos)}

      </div>

    </details>

  `).join("")||

    `<div class="card">

      <p class="muted">

        No expense records in this period.

      </p>

    </div>`;
}

function expensesPage(){
  if(!vehicle())return `
    <h2>Expenses</h2>
    <div class="card">
      Add or restore a vehicle first.
      <button data-tab="Garage">Open Garage</button>
    </div>`;

  const a=expenseFiltered();
  const missing=a.filter(r=>!expenseKnown(r)).length;

  const periods=[
    ["all","Lifetime"],
    ["month","This month"],
    ["lastmonth","Last month"],
    ["year","This year"],
    ["lastyear","Last year"],
    ["custom","Custom date range"]
  ];

  return `
    <h2>Expenses</h2>

    <label>Expense period
      <select id="expensePeriod">
        ${periods.map(([key,label])=>`
          <option value="${key}"
            ${expensePeriod===key?"selected":""}>
            ${label}
          </option>`
        ).join("")}
      </select>
    </label>

    ${expensePeriod==="custom"?`
      <div class="card">
        <label>From
          <input type="date" id="expenseFrom"
            value="${esc(expenseFrom)}">
        </label>

        <label>To
          <input type="date" id="expenseTo"
            value="${esc(expenseTo)}">
        </label>

        ${!expenseFrom||!expenseTo||
          expenseFrom>expenseTo?
          '<p class="amber">Select a valid date range.</p>':
          ""}
      </div>
    `:""}

    <div class="card" style="
      background:linear-gradient(
        120deg,#163453,#23669b);
      color:white;padding:22px">

      <small>TOTAL RECORDED EXPENSES</small>

      <div class="metric"
        style="font-size:36px">
        ${money(expenseTotal(a))}
      </div>

      <small>
        ${periods.find(p=>p[0]===expensePeriod)[1]}
        · CAD
      </small>
    </div>

    ${expenseTiles(a)}

    ${missing?`
      <div class="card">
        <strong class="amber">
          ${missing} record(s) with missing costs
        </strong>
        <p><small>
          Unknown amounts are excluded from totals.
        </small></p>
      </div>
    `:""}

    ${expenseChart()}

    <h2>Expense history</h2>
    <small>Most recent activity date first</small>

    <button class="primary" id="exportExpenses">
      Export expenses (CSV)
    </button>

    ${expenseHistory(a)}
  `;
}

function expenseCSVCell(value){
  let text=String(value??"");

  if(/^[\s]*[=+\-@\t\r\n]/.test(text)){
    text="'"+text;
  }

  return '"'+text.replace(/"/g,'""')+'"';
}

function exportExpenseCSV(){
  const a=expenseFiltered();

  const rows=[
    ["Date","Type","Category","Odometer",
      "Method","Retailer","Cost CAD",
      "Notes","Purchased products"],

    ...a.map(r=>[
      r.date,
      r.type==="Care"?"Car Care":r.type,
      expenseCategory(r),
      r.purchase?"":r.km,
      r.method||"",
      r.purchase?.retailer||r.store||"",
      expenseKnown(r)?Number(r.cost).toFixed(2):"",
      r.notes||"",
      (r.purchase?.items||[])
        .map(i=>i.name+" x "+i.qty).join("; ")
    ])
  ];

  const csv="\uFEFF"+rows.map(row=>
    row.map(expenseCSVCell).join(",")
  ).join("\r\n");

  const blob=new Blob([csv],{
    type:"text/csv;charset=utf-8;"
  });

  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");

  link.href=url;
  link.download="MyGarage-Expenses-"+today()+".csv";
  link.click();

  setTimeout(()=>URL.revokeObjectURL(url),3000);
}

document.addEventListener("change",e=>{
  if(e.target.id==="expensePeriod"){
    expensePeriod=e.target.value;
    render();
  }

  if(e.target.id==="expenseFrom"){
    expenseFrom=e.target.value;
    render();
  }

  if(e.target.id==="expenseTo"){
    expenseTo=e.target.value;
    render();
  }

  if(e.target.id==="expenseChartYear"){
    expenseYear=Number(e.target.value);
    render();
  }
});

document.addEventListener("click",e=>{
  const b=e.target.closest("button");

  if(b?.id==="exportExpenses"){
    exportExpenseCSV();
  }
});

// End of expenses.js
