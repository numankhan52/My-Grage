"use strict";

/* MY GARAGE 4.0 - PREMIUM SETTINGS */

function premiumSettingsRow(label,value){

  return `
    <div class="premium-line premium-row">

      <span>${esc(label)}</span>

      <strong>${esc(value)}</strong>

    </div>
  `;
}

function premiumBackupDays(){

  if(!state.lastBackup)return null;

  const last=Date.parse(state.lastBackup);

  if(!Number.isFinite(last))return null;

  return Math.max(
    0,
    Math.floor((Date.now()-last)/86400000)
  );
}

function premiumBackupStatus(){

  const days=premiumBackupDays();

  if(days===null){

    return `
      <span class="status-badge badge-neutral">
        No backup date recorded
      </span>
    `;
  }

  if(days>=30&&state.backupReminder!==false){

    return `
      <span class="status-badge badge-warning">
        Backup recommended
      </span>
    `;
  }

  return `
    <span class="status-badge badge-success">
      Backup export recorded
    </span>
  `;
}

function premiumBackupCard(){

  const days=premiumBackupDays();

  const last=state.lastBackup
    ?new Date(state.lastBackup)
    :null;

  const date=last&&Number.isFinite(last.getTime())
    ?last.toLocaleDateString("en-CA",{
      month:"short",
      day:"numeric",
      year:"numeric"
    })
    :"Not recorded";

  return `

    <div class="card">

      <h2 class="icon-label">

        ${garageIcon("Backup",23)}

        Data backup and restore

      </h2>

      ${premiumBackupStatus()}

      ${premiumSettingsRow(
        "Last backup export",date
      )}

      ${days!==null?
        premiumSettingsRow(
          "Time since last backup",
          days===0?"Today":days+" days"
        ):""}

      <p class="muted">

        Backups include all vehicles, VIN numbers,
        original and dashboard photos,
        maintenance records, fuel purchases,
        care routines, invoices, reminders
        and custom product lists.

      </p>

      <label style="
        display:flex;
        align-items:center;
        gap:12px;
        padding:14px 0">

        <input type="checkbox"
          id="premiumBackupReminder"
          ${state.backupReminder!==false
            ?"checked":""}
          style="
            width:23px;
            height:23px;
            margin:0;
            flex-shrink:0">

        <span>

          Remind me every 30 days

        </span>

      </label>

      <small>

        Backup reminders appear inside the app.

      </small>

      <button type="button"
        class="primary"
        id="exportBackup">

        ${garageIcon("Backup",21)}

        Export JSON backup

      </button>

      <div style="
        border-top:1px solid var(--border);
        margin-top:20px;
        padding-top:15px">

        <h3>

          Restore backup

        </h3>

        <label>

          Select My Garage or AutoCare backup

          <input type="file"
            id="restoreBackup"
            accept=".json,application/json">

        </label>

        <p class="muted">

          Restoring a backup replaces current data
          after confirmation.

          Export a fresh backup before restoring.

        </p>

      </div>

    </div>
  `;
}

function premiumRecordCounts(){

  const a=state.records;

  return `

    <div class="card">

      <h2 class="icon-label">

        ${garageIcon("Garage",23)}

        Your garage in numbers

      </h2>

      ${premiumSettingsRow(
        "Vehicles",state.vehicles.length
      )}

      ${premiumSettingsRow(
        "Maintenance records",
        a.filter(r=>
          r.type==="Maintenance"
        ).length
      )}

      ${premiumSettingsRow(
        "Fuel records",
        a.filter(r=>
          r.type==="Fuel"
        ).length
      )}

      ${premiumSettingsRow(
        "Care activity records",
        a.filter(r=>
          r.type==="Care"&&!r.purchase
        ).length
      )}

      ${premiumSettingsRow(
        "Detailing purchase records",
        a.filter(r=>
          r.type==="Care"&&r.purchase
        ).length
      )}

      ${premiumSettingsRow(
        "Maintenance reminders",
        state.reminders.length
      )}

      ${premiumSettingsRow(
        "Photo attachments",
        a.reduce((sum,r)=>
          sum+(Array.isArray(r.photos)
            ?r.photos.length:0),0)
      )}

      ${premiumSettingsRow(
        "Total saved records",a.length
      )}

      <p class="muted">

        Counts include all vehicles
        stored in My Garage.

      </p>

    </div>
  `;
}

function premiumAppearance(){

  const options=[
    ["auto","System"],
    ["light","Light"],
    ["dark","Dark"]
  ];

  return `

    <div class="card">

      <h2 class="icon-label">

        ${garageIcon("Settings",23)}

        Appearance

      </h2>

      <div style="
        display:grid;
        grid-template-columns:
          repeat(3,minmax(0,1fr));
        gap:8px">

        ${options.map(([value,label])=>`

          <button type="button"
            data-premiumtheme="${value}"
            aria-pressed="${state.theme===value}"
            style="
              padding:14px 5px;
              ${state.theme===value
                ?"border-color:var(--blue);color:var(--blue);font-weight:600;":
                ""}">

            ${label}

          </button>

        `).join("")}

      </div>

      <p class="muted">

        System appearance follows
        your iPhone's light and dark mode.

      </p>

    </div>
  `;
}

function premiumProductSettings(){

  return `

    <div class="card">

      <h2 class="icon-label">

        ${garageIcon("Wash",23)}

        Car wash products

      </h2>

      ${Object.keys(defaultProducts).map(key=>`

        <h3 style="margin-top:20px">

          ${key==="prewash"
            ?"Pre-wash products":
            "Shampoos"}

        </h3>

        ${defaultProducts[key].map(product=>`

          <div class="premium-line premium-row">

            <span>${esc(product)}</span>

            <small>Default</small>

          </div>

        `).join("")}

        ${(state.products?.[key]||[]).map(product=>`

          <div class="premium-line premium-row">

            <span>${esc(product)}</span>

            <button type="button"
              class="danger"
              data-removeproduct="${esc(product)}"
              data-kind="${key}">

              ${garageIcon("Delete",17)}

              Remove

            </button>

          </div>

        `).join("")}

        <button type="button"
          class="secondary primary"
          data-addproduct="${key}">

          ${garageIcon("Plus",18)}

          Add product

        </button>

      `).join("")}

      <p class="muted">

        Removing custom products does not
        change your historical car wash records.

        Default products cannot be removed.

      </p>

    </div>
  `;
}

function premiumAbout(){

  return `

    <div class="card">

      <h2 class="icon-label">

        ${garageIcon("Garage",25)}

        About My Garage

      </h2>

      <div style="
        text-align:center;
        padding:20px 0">

        <div style="
          width:84px;
          height:84px;
          margin:auto;
          display:grid;
          place-items:center;
          border-radius:23px;
          background:#163453;
          color:#e3edf7">

          ${garageIcon("Garage",55)}

        </div>

        <h2>My Garage</h2>

        <strong>Version 4.0</strong>

        <p class="muted">

          Premium Edition

        </p>

        <p>

          Your vehicle. Your records.
          Your garage.

        </p>

      </div>

      <div class="premium-line">

        <strong>Private by design</strong>

        <p class="muted">

          Vehicle records and photos are stored
          locally on your device.
          GitHub hosts the application code only.

        </p>

      </div>

      <div class="premium-line">

        <strong>Offline functionality</strong>

        <p class="muted">

          Essential features are available offline
          after the application files are cached.

        </p>

      </div>

      <div class="premium-line">

        <strong>Maintenance reminders</strong>

        <p class="muted">

          Reminders are calculated from your saved
          mileage and service dates.
          No live vehicle connection is required.

        </p>

      </div>

      <div class="premium-line">

        <strong>Data protection</strong>

        <p class="muted">

          Device storage is not a permanent backup.
          Keep regular JSON backups in your
          personal iCloud Drive.

        </p>

      </div>

    </div>
  `;
}

function premiumSettings(){

  return `

    <h1>Settings</h1>

    <p class="muted">

      Appearance, preferences,
      data management and app information.

    </p>

    ${premiumAppearance()}

    ${premiumBackupCard()}

    ${premiumRecordCounts()}

    ${premiumProductSettings()}

    ${premiumAbout()}

  `;
}

document.addEventListener("click",async e=>{

  const b=e.target.closest(
    "[data-premiumtheme]"
  );

  if(!b)return;

  const theme=b.dataset.premiumtheme;

  if(!["auto","light","dark"].includes(theme))
    return;

  const previous=state.theme;

  state.theme=theme;

  try{

    await save();

    render();

  }catch(error){

    state.theme=previous;

    alert("Unable to save appearance.");
  }

});

document.addEventListener("change",async e=>{

  if(e.target.id==="premiumBackupReminder"){

    const previous=state.backupReminder;

    state.backupReminder=e.target.checked;

    try{

      await save();

    }catch(error){

      state.backupReminder=previous;

      render();

      alert("Unable to save backup preference.");
    }
  }

});

// End of settings.js
