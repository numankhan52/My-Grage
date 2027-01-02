"use strict";

/* MY GARAGE 4.0 - PREMIUM HOME DASHBOARD */

function dashboardDate(date){
  if(!date)return "Not scheduled";

  const d=new Date(date+"T12:00:00");

  return Number.isFinite(d.getTime())
    ?d.toLocaleDateString("en-CA",{
      month:"short",
      day:"numeric",
      year:"numeric"
    })
    :"Not scheduled";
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

function premiumBadge(date,km){
  const [label,color]=status(date,km);

  const style={
    green:"badge-success",
    amber:"badge-warning",
    red:"badge-danger",
    muted:"badge-neutral"
  };

  return `<span class="status-badge
    ${style[color]||"badge-neutral"}">
    ${esc(label)}
  </span>`;
}

function premiumReminders(){
  const v=vehicle();

  if(!v)return [];

  const a=sorted(records());
  const seen=new Set();

  const automatic=a
    .filter(r=>r.type!=="Fuel"&&!r.purchase)
    .filter(r=>{
      const key=r.type+":"+r.category+":"+
        (r.custom||"");

      if(seen.has(key))return false;

      seen.add(key);

      return r.months||r.interval;
    })
    .map(r=>({
      name:r.custom||r.category,

      date:r.months
        ?addMonths(r.date,r.months):"",

      km:r.interval
        ?Number(r.km)+Number(r.interval):"",

      lastKm:r.km,
      lastDate:r.date,
      automatic:true
    }));

  const manual=state.reminders.filter(
    r=>r.vehicle===v.id
  );

  return [...manual,...automatic];
}

function dashboardOil(reminders){
  return reminders.filter(r=>
    /engine oil|oil change|oil.*filter/i.test(
      r.name||""
    )
  ).sort((a,b)=>{
    const rank=r=>{
      const s=status(r.date,r.km)[0];

      return s==="Due or overdue"?0:
        s==="Due soon"?1:
        s==="Upcoming"?2:3;
    };

    return rank(a)-rank(b)||
      (a.date||"9999")
        .localeCompare(b.date||"9999")||
      Number(a.km||Infinity)-
        Number(b.km||Infinity);
  })[0];
}
function premiumVehicleIdentity(name){

  const fullName=String(name||"My Vehicle").trim();

  const match=fullName.match(
    /^(\d{4}\s+Mazda\s+CX-9)\s+(.+)$/i
  );

  if(match){

    const specs=match[2]
      .replace(/\b(AWD|FWD|4WD)\b/gi," · $1 · ")
      .replace(/\s+/g," ")
      .trim();

    return {
      title:match[1],
      subtitle:specs
    };
  }

  return {
    title:fullName,
    subtitle:"My Vehicle"
  };
}
/* PREMIUM SHOWROOM VEHICLE PRESENTATION */

/* ========================================
   PERMANENT SHOWROOM VEHICLE IMAGE
   APPROVED HOME PREVIEW 6
   ======================================== */

function isShowroomMazda(v){

  return /\b2012\s+Mazda\s+CX[\s-]?9\b/i.test(
    String(v?.name||"")
  );

}

function premiumVehicleImage(v){

  if(isShowroomMazda(v)){

    return "./mazda-cx9.png";

  }

  return imageOK(v?.photo)
    ?v.photo
    :"";

}

function premiumVehicleHero(v){

  const identity=premiumVehicleIdentity(v.name);

  const permanentMazda=isShowroomMazda(v);

  const vehicleImage=premiumVehicleImage(v);

  return `

    <section class="vehicle-hero premium-showroom">

      <div class="vehicle-hero-title">
        ${esc(identity.title)}
      </div>

      <div class="vehicle-hero-subtitle">
        ${esc(identity.subtitle)}
      </div>

      <div class="vehicle-odometer">
        ${Number(v.km).toLocaleString()} km
      </div>

      <div class="vehicle-odometer-caption">
        <small>Last recorded odometer</small>
      </div>

      <div class="vehicle-display
        ${permanentMazda
          ?"showroom-display"
          :"standard-display"}">

        ${permanentMazda?`

          <div class="showroom-ambient"
            aria-hidden="true"></div>

          <div class="showroom-ground"
            aria-hidden="true"></div>

          <img
            class="showroom-vehicle permanent-cx9"
            src="${esc(vehicleImage)}"
            alt="2012 Mazda CX-9">

        `:vehicleImage?`

          <img
            class="showroom-fallback"
            src="${esc(vehicleImage)}"
            alt="Vehicle photograph"
            style="
              border-radius:16px;
              max-height:260px;
              filter:none">

        `:`

          <div style="
            color:var(--muted);
            text-align:center">

            ${garageIcon("Garage",96)}

            <p>Add your vehicle photo in Garage</p>

          </div>

        `}

      </div>

    </section>

  `;

}

function premiumQuickActions(){

  const actions=[
    ["Maintenance","Maintenance","Add Service"],
    ["Fuel","Fuel","Log Fuel"],
    ["Wash","Wash","Log Wash"],
    ["Odometer","Odometer","Odometer"]
  ];

  return `<div class="quick-actions">

    ${actions.map(([action,icon,label])=>`
      <button type="button"
        class="quick-action"
        data-quick="${action}">

        <span class="quick-action-icon">
          ${garageIcon(icon,25)}
        </span>

        <span>${label}</span>

      </button>
    `).join("")}

  </div>`;
}

function premiumAlertBanner(reminders){

  const alerts=reminders.filter(r=>{
    const s=status(r.date,r.km)[0];

    return s==="Due soon"||
      s==="Due or overdue";
  });

  if(!alerts.length)return "";

  const overdue=alerts.filter(r=>
    status(r.date,r.km)[0]==="Due or overdue"
  );

  return `
    <div class="maintenance-alert
      ${overdue.length?"overdue":""}">

      <div class="icon-label">
        ${garageIcon("Bell",22)}

        <strong>
          ${overdue.length
            ?overdue.length+
              " maintenance item(s) due or overdue"
            :alerts.length+
              " maintenance item(s) due soon"}
        </strong>
      </div>

      <p>
        ${alerts.map(r=>esc(r.name)).join(" · ")}
      </p>

      <button type="button"
        class="secondary"
        data-showreminders="true">
        View reminders
      </button>
    </div>`;
}

/* ========================================
   PREMIUM COMPACT DASHBOARD CARDS
   ======================================== */

function premiumFuelTile(){

  const e=economy();

  const hasEconomy=
    e&&Number.isFinite(Number(e.per100))&&
    Number(e.per100)>0;

  return `

    <div class="card showroom-stat-card">

      <div class="showroom-stat-heading">

        ${garageIcon("Fuel",23)}

        <span>Fuel economy</span>

      </div>

      ${hasEconomy?`

        <div class="showroom-stat-value">

          ${Number(e.per100).toFixed(2)} L/100 km

        </div>

        <div class="showroom-stat-detail">

          ${(100/Number(e.per100)).toFixed(2)} km/L

        </div>

      `:`

        <div class="showroom-stat-value">

          Not yet recorded

        </div>

      `}

    </div>

  `;
}

function premiumOilTile(oil){

  const v=vehicle();

  const remaining=
    oil&&oil.km!==""&&oil.km!=null
      ?Number(oil.km)-Number(v.km)
      :null;

  const hasMileage=
    remaining!==null&&Number.isFinite(remaining);

  let mileageText="Not scheduled";
  let mileageClass="";

  if(hasMileage){

    if(remaining<0){

      mileageText=
        Math.abs(remaining).toLocaleString()+
        " km overdue";

      mileageClass="red";

    }else if(remaining===0){

      mileageText="Due now";

      mileageClass="amber";

    }else{

      mileageText=
        remaining.toLocaleString()+
        " km remaining";

    }

  }else if(oil?.date){

    mileageText="No mileage set";

  }

  return `

    <div class="card showroom-stat-card">

      <div class="showroom-stat-heading">

        ${garageIcon("Oil",23)}

        <span>Next oil change</span>

      </div>

      <div class="showroom-stat-value ${mileageClass}">

        ${esc(mileageText)}

      </div>

      ${oil?.date?`

        <div class="showroom-stat-detail">

          ${dashboardDate(oil.date)}

        </div>

      `:""}

    </div>

  `;
}

function premiumServiceProgress(r){

  const v=vehicle();

  const normalise=s=>
    String(s||"")
      .toLowerCase()
      .replace(/&/g,"and")
      .replace(/\s+/g," ")
      .trim();

  const last=sorted(records()).find(x=>
    x.type==="Maintenance" &&
    normalise(x.custom||x.category)===
    normalise(r.name)
  );

  const lastKm=r.lastKm??last?.km;

  const lastDate=r.lastDate??last?.date;

  let progress=null;

  if(r.km!==""&&r.km!=null&&
     lastKm!=null&&Number(r.km)>Number(lastKm)){

    progress=(
      (Number(v.km)-Number(lastKm))/
      (Number(r.km)-Number(lastKm))
    )*100;
  }

  if(r.date&&lastDate){

    const start=Date.parse(lastDate);
    const end=Date.parse(r.date);
    const now=Date.parse(today());

    if(Number.isFinite(start)&&
       Number.isFinite(end)&&end>start){

      const dateProgress=
        (now-start)/(end-start)*100;

      progress=progress===null
        ?dateProgress
        :Math.max(progress,dateProgress);
    }
  }

  if(progress===null||
     !Number.isFinite(progress))return "";

  progress=Math.max(0,Math.min(100,progress));

  const s=status(r.date,r.km)[0];

  const color=
    s==="Due or overdue"?"overdue":
    s==="Due soon"?"warning":"";

  return `
    <div class="progress-track">
      <div class="progress-fill ${color}"
        style="width:${progress}%">
      </div>
    </div>

    <small>
      ${Math.round(progress)}% of service interval
    </small>`;
}

function premiumReminderCard(r){

  return `
    <div class="premium-line">

      <div class="premium-row">

        <strong>${esc(r.name)}</strong>

        ${premiumBadge(r.date,r.km)}

      </div>

      <p>
        ${r.km!==""&&r.km!=null
          ?Number(r.km).toLocaleString()+" km"
          :"No mileage set"}

        ${r.date?
          " · "+dashboardDate(r.date):""}
      </p>

      ${premiumServiceProgress(r)}

      ${r.id?`
        <div style="margin-top:10px">

          <button data-remedit="${esc(r.id)}">
            ${garageIcon("Edit",16)} Edit
          </button>

          <button class="danger"
            data-remdelete="${esc(r.id)}">
            ${garageIcon("Delete",16)} Delete
          </button>

        </div>
      `:""}

    </div>`;
}

function premiumRecentMaintenance(a){

  const recent=a.filter(
    r=>r.type==="Maintenance"
  ).slice(0,3);

  return `
    <h2 class="icon-label">
      ${garageIcon("Maintenance",23)}
      Recent maintenance
    </h2>

    <div class="card">

      ${recent.map(r=>`
        <div class="premium-line">

          <strong>
            ${esc(r.custom||r.category)}
          </strong>

          <p><small>
            ${dashboardDate(r.date)}
            · ${Number(r.km)
              .toLocaleString()} km
          </small></p>

        </div>
      `).join("")||
        "<p>No maintenance records yet.</p>"}

      <button type="button"
        class="secondary primary"
        data-tab="Maintenance">
        View service history
      </button>

    </div>`;
}

function premiumCareStatus(a){

  const careItems=[
    ["Car Wash","Car Wash","Wash"],
    ["Interior Care","Interior Care","Interior"],
    ["Exterior Care","Exterior Care","Exterior"],
    ["Ceramic Coating","Ceramic Coating","Ceramic"],
    ["Glass Care","Glass Coating","Glass"]
  ];

  return `
    <h2 class="icon-label">
      ${garageIcon("Care",23)}
      Exterior and Interior Care
    </h2>

    <div class="card">

      ${careItems.map(([key,label,icon])=>{

        const last=a.find(r=>
          r.type==="Care"&&
          (r.category===key||
           r.category===label)
        );

        return `
          <div class="premium-line">

            <div class="premium-row">

              <span class="icon-label">
                ${garageIcon(icon,21)}

                <strong>${label}</strong>
              </span>

              <small>
                ${last
                  ?dashboardElapsed(last.date)
                  :"Not logged"}
              </small>

            </div>

            ${last?`
              <p><small>
                ${dashboardDate(last.date)}
              </small></p>

              ${last.product?`
                <p>${esc(last.product)}</p>
              `:""}

              ${Array.isArray(last.activities)?`
                <p><small>
                  ${last.activities
                    .map(esc).join(", ")}
                </small></p>
              `:""}

              ${last.months?`
                <p><small>
                  Next: ${dashboardDate(
                    addMonths(
                      last.date,last.months
                    )
                  )}
                </small></p>
              `:""}

            `:""}

          </div>`;
      }).join("")}

      <button type="button"
        class="secondary primary"
        data-tab="Care">
        View care history
      </button>

    </div>`;
}

function newHome(){

  const v=vehicle();

  if(!v)return `
    <div class="card">
      <h2>Welcome to My Garage</h2>

      <p>
        Add your first vehicle
        or restore your backup.
      </p>

      <button data-tab="Garage">
        Add vehicle
      </button>

      <button data-tab="Settings">
        Restore backup
      </button>
    </div>`;

  const a=sorted(records());
  const reminders=premiumReminders();
  const oil=dashboardOil(reminders);

  return `
  ${premiumVehicleHero(v)}

${premiumAlertBanner(reminders)}


${premiumQuickActions()}

    <div class="grid">
      ${premiumFuelTile()}
      ${premiumOilTile(oil)}
    </div>

    <section id="premiumReminders">

      <h2 class="icon-label">
        ${garageIcon("Bell",23)}
        Maintenance reminders
      </h2>

      <div class="card">

        ${reminders.map(
          premiumReminderCard
        ).join("")||
          "<p>No reminders scheduled.</p>"}

        <button class="primary"
          id="addReminder">

          ${garageIcon("Plus",20)}
          Add reminder

        </button>

      </div>

    </section>

    ${premiumRecentMaintenance(a)}

    ${premiumCareStatus(a)}
  `;
}

document.addEventListener("click",e=>{

  const b=e.target.closest("button");

  if(!b)return;

  if(b.dataset.showreminders){

    tab="Home";
    render();

    $("premiumReminders")?.scrollIntoView({
      behavior:"smooth",
      block:"start"
    });
  }

  if(b.dataset.quick){

    const action=b.dataset.quick;

    editing=null;

    if(action==="Wash"){

      tab="Care";
      careFormVisible=true;
      careSelectedCategory="Car Wash";
      careExpanded.add("Car Wash");

    }else if(action==="Odometer"){

  tab="Garage";

}else if(action==="Maintenance"){

  tab="Maintenance";
  serviceFormVisible=true;

}else if(action==="Fuel"){

  tab="Fuel";
  fuelFormVisible=true;

}else{

  tab=action;
}

    render();

    setTimeout(()=>{

      const target=
        action==="Odometer"
          ?$("vehicleForm"):
        action==="Wash"
          ?$("careEditor"):
          $("recordForm");

      target?.scrollIntoView({
        behavior:"smooth",
        block:"start"
      });

      if(action==="Odometer"){
        $("vehicleForm")
          ?.elements.km?.focus();
      }

    },100);
  }

});

// End of home.js
