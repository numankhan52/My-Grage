"use strict";

function dashboardDate(date){
  if(!date)return "Not scheduled";
  const d=new Date(date+"T12:00:00");
  return Number.isFinite(d.getTime())
    ? d.toLocaleDateString("en-CA",{
        month:"short",day:"numeric",year:"numeric"
      })
    : "Not scheduled";
}

function dashboardElapsed(date){
  if(!date)return "Not logged";
  const days=Math.round(
    (Date.parse(today())-Date.parse(date))/86400000
  );
  if(!Number.isFinite(days))return "Not logged";
  if(days<0)return "Future date";
  if(days===0)return "Today";
  if(days===1)return "Yesterday";
  return days+" days ago";
}

function dashboardOil(reminders){
  return reminders.filter(r=>
    /engine oil|oil change|oil.*filter/i.test(r.name||"")
  ).sort((a,b)=>{
    const rank=r=>{
      const s=status(r.date,r.km)[0];
      return s==="Due or overdue"?0:
        s==="Due soon"?1:
        s==="Upcoming"?2:3;
    };
    return rank(a)-rank(b)||
      (a.date||"9999").localeCompare(b.date||"9999")||
      Number(a.km||Infinity)-Number(b.km||Infinity);
  })[0];
}

function newHome(){
  const v=vehicle();

  if(!v)return `
    <div class="card">
      <h2>Welcome to My Garage</h2>
      <p>Add your first vehicle or restore your backup.</p>
      <button data-tab="Garage">Add vehicle</button>
      <button data-tab="Settings">Restore backup</button>
    </div>`;

  const a=sorted(records());
  const e=economy();
  const seen=new Set();

  const automatic=a.filter(r=>r.type!=="Fuel"&&!r.purchase)
    .filter(r=>{
      const key=r.type+":"+r.category+":"+(r.custom||"");
      if(seen.has(key))return false;
      seen.add(key);
      return r.months||r.interval;
    }).map(r=>({
      name:r.custom||r.category,
      date:r.months?addMonths(r.date,r.months):"",
      km:r.interval?Number(r.km)+Number(r.interval):""
    }));

  const manual=state.reminders.filter(r=>r.vehicle===v.id);
  const oil=dashboardOil([...manual,...automatic]);

  const oilRemaining=oil&&oil.km!==""&&oil.km!=null
    ? Number(oil.km)-Number(v.km):null;

  const oilStatus=oil?status(oil.date,oil.km):null;

  const recent=a.filter(r=>r.type==="Maintenance")
    .slice(0,3);

  const careItems=[
    ["Car Wash","Car Wash"],
    ["Interior Care","Interior Care"],
    ["Exterior Care","Exterior Care"],
    ["Ceramic Coating","Ceramic Coating"],
    ["Glass Care","Glass Coating"]
  ];

  return `
    <div class="card">
      ${imageOK(v.photo)?`
        <img class="vehicle-photo"
          src="${esc(v.photo)}">`:""}

      <h2>${esc(v.name)}</h2>
      <div class="metric">
        ${Number(v.km).toLocaleString()} km
      </div>
      <small>Current odometer</small>
    </div>

    <div class="grid">

      <div class="card">
        <small>Average fuel economy</small>

        <div class="metric">
          ${e&&e.per100>0?e.per100.toFixed(2):"—"}
        </div>
        <small>L/100 km</small>

        <hr>

        <div class="metric">
          ${e&&e.per100>0?(100/e.per100).toFixed(2):"—"}
        </div>
        <small>km/L</small>
      </div>

      <div class="card">
        <small>Next oil change</small>

        <div class="metric">
          ${oilRemaining===null?"—":
            Math.abs(oilRemaining).toLocaleString()}
        </div>

        <small>${oilRemaining===null?
          "No mileage set":
          oilRemaining<0?"km overdue":
          oilRemaining===0?"Due now":
          "km remaining"}
        </small>

        <hr>

        <strong>${dashboardDate(oil?.date)}</strong>
        <p><small>Due date</small></p>

        ${oil&&oil.km!==""&&oil.km!=null?`
          <small>At ${Number(oil.km).toLocaleString()} km</small>
        `:""}

        ${oilStatus?`
          <p class="${oilStatus[1]}">
            ${esc(oilStatus[0])}
          </p>
        `:""}

        <small>Whichever comes first</small>
      </div>

    </div>

    <h2>🔔 Maintenance reminders</h2>

    ${manual.map(r=>
      reminderCard(r.name,r.date,r.km,r.id)
    ).join("")}

    ${automatic.map(r=>
      reminderCard(r.name,r.date,r.km)
    ).join("")}

    ${manual.length+automatic.length===0?`
      <div class="card">No reminders scheduled.</div>
    `:""}

    <button class="primary" id="addReminder">
      + Add reminder
    </button>

    <h2 style="margin-top:24px">
      🔧 Recent maintenance
    </h2>

    <div class="card">
      ${recent.map(r=>`
        <div style="padding:12px 0;
          border-bottom:1px solid var(--border)">
          <strong>${esc(r.custom||r.category)}</strong>
          <p><small>
            ${dashboardDate(r.date)} ·
            ${Number(r.km).toLocaleString()} km
          </small></p>
        </div>
      `).join("")||"<p>No maintenance records yet.</p>"}

      <button data-tab="Maintenance">
        View service history
      </button>
    </div>

    <h2>✨ Exterior and Interior Care</h2>

    <div class="card">
      ${careItems.map(([key,label])=>{
        const last=a.find(r=>r.type==="Care"&&
          (r.category===key||r.category===label));

        return `
          <div style="padding:12px 0;
            border-bottom:1px solid var(--border)">

            <strong>${esc(label)}</strong>

            <p>${last?
              dashboardDate(last.date):
              "Not logged"}</p>

            ${last?`
              <small>${dashboardElapsed(last.date)}</small>
            `:""}

            ${last?.product?`
              <p>${esc(last.product)}</p>
            `:""}

            ${Array.isArray(last?.activities)?`
              <p><small>
                ${last.activities.map(esc).join(", ")}
              </small></p>
            `:""}

            ${last?.months?`
              <p><small>
                Next: ${dashboardDate(
                  addMonths(last.date,last.months)
                )}
              </small></p>
            `:""}

          </div>`;
      }).join("")}

      <button data-tab="Care">
        View care history
      </button>
    </div>`;
}

// End of home.js
