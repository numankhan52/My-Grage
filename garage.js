"use strict";

/* ========================================
   MY GARAGE 4.0 - PREMIUM EDITION
   APPROVED GARAGE PREVIEW 2
   ======================================== */

/* VEHICLE PROFILE CARDS */

function premiumVehicleList(){

  const current=vehicle();

  return state.vehicles.map(v=>{

    const identity=premiumVehicleIdentity(v.name);
    const selected=current?.id===v.id;
    const photo=premiumVehicleImage(v);

    return `

      <div class="card garage-profile-card">

        <div class="garage-profile-layout">

          <div class="garage-vehicle-thumbnail
            ${isShowroomMazda(v)
              ?"garage-showroom-thumbnail":""}">

            ${photo?`

              <img
                src="${esc(photo)}"
                alt="${esc(v.name)}">

            `:`

              ${garageIcon("Garage",65)}

            `}

          </div>

          <div class="garage-profile-info">

            <div class="garage-profile-title">
              ${esc(identity.title)}
            </div>

            <div class="garage-profile-subtitle">
              ${esc(identity.subtitle)}
            </div>

            <div class="garage-profile-odometer">

              ${Number(v.km).toLocaleString()} km

            </div>

            ${selected?`

              <div class="garage-selected-badge">

                ${garageIcon("Check",16)}

                Selected

              </div>

            `:`

              <button type="button"
                class="secondary"
                data-vehicle="${esc(v.id)}">

                Select vehicle

              </button>

            `}

            <div class="garage-vin-row">

              <small>VIN</small>

              <span>

                ${v.vin
                  ?esc(v.vin)
                  :"Not recorded"}

              </span>

            </div>

          </div>

        </div>

      </div>

    `;

  }).join("");

}

/* GARAGE MAIN SCREEN */

function premiumGarage(){

  const v=vehicle();

  return `

    <h1>My Vehicles</h1>

    ${premiumVehicleList()}

    <details
      class="card garage-edit-card"
      id="garageVehicleEditor"
      ${v?"":"open"}>

      <summary class="premium-row">

        <span class="icon-label">

          ${garageIcon("Edit",23)}

          <strong>

            ${v
              ?"Edit vehicle details"
              :"Add vehicle"}

          </strong>

        </span>

        <span class="chevron">

          ${garageIcon("Chevron",20)}

        </span>

      </summary>

      <form id="vehicleForm"
        style="margin-top:20px">

        ${field(
          "name",
          "Vehicle name",
          "text",
          v?.name||"",
          "required"
        )}

        ${field(
          "km",
          "Current odometer (km)",
          "number",
          v?.km??0,
          'min="0" max="9999999" required'
        )}

        ${field(
          "vin",
          "Vehicle Identification Number (VIN)",
          "text",
          v?.vin||"",
          'maxlength="17" minlength="17" pattern="[A-HJ-NPR-Za-hj-npr-z0-9]{17}" autocapitalize="characters" autocomplete="off" style="text-transform:uppercase"'
        )}

        <h3 style="margin-top:24px">

          ${garageIcon("Photo",21)}

          Original vehicle photo

        </h3>

        <p class="muted">

          Your original photograph is retained
          in your vehicle profile and backup.

        </p>

        ${v&&imageOK(v.photo)?`

          <img class="vehicle-photo"
            src="${esc(v.photo)}"
            alt="Original vehicle photograph">

        `:""}

        <label>

          ${v&&imageOK(v.photo)
            ?"Change original photo"
            :"Select original photo"}

          <input type="file"
            name="photo"
            accept="image/*">

        </label>

        ${v&&imageOK(v.photo)?`

          <button type="button"
            class="danger"
            data-removevehiclephoto="photo">

            ${garageIcon("Delete",17)}

            Remove original photo

          </button>

        `:""}

        <button type="submit"
          class="primary"
          style="margin-top:22px">

          ${garageIcon("Check",20)}

Save vehicle

</button>

${v?`

  <button type="button"
    class="danger primary"
    style="margin-top:12px"
    data-deletevehicle="${esc(v.id)}">

    ${garageIcon("Delete",20)}

    Delete vehicle

  </button>

`:""}

</form>

    </details>

    ${v?`

      <button type="button"
        class="garage-add-button"
        id="newVehicle">

        ${garageIcon("Plus",24)}

        Add another vehicle

      </button>

    `:""}

  `;

}

/* SAVE VEHICLE DETAILS */

async function savePremiumVehicle(form){

  const d=new FormData(form);

  const name=String(
    d.get("name")||""
  ).trim();

  const km=Number(d.get("km"));

  const vin=String(
    d.get("vin")||""
  ).trim().toUpperCase();

  if(!name){

    alert("Enter a vehicle name.");

    return false;

  }

  if(!Number.isFinite(km)||
     km<0||km>9999999||
     !Number.isInteger(km)){

    alert("Enter a valid odometer reading.");

    return false;

  }

  if(vin&&!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)){

    alert("Enter a valid 17-character VIN.");

    return false;

  }

  const existing=vehicle();

  const updated=existing
    ?{...existing}
    :{
      id:uid(),
      photo:"",
      dashboardPhoto:""
    };

  updated.name=name;
  updated.km=km;
  updated.vin=vin;

  const photo=d.get("photo");

  if(photo?.size){

    updated.photo=await readPhoto(photo);

  }

  const previousVehicles=state.vehicles;
  const previousSelection=state.selected;

  state.vehicles=existing
    ?state.vehicles.map(v=>
      v.id===updated.id?updated:v
    )
    :[...state.vehicles,updated];

  state.selected=updated.id;

  try{

    await save();

    editing=null;

    render();

    return true;

  }catch(error){

    state.vehicles=previousVehicles;
    state.selected=previousSelection;

    throw error;

  }

}

/* REMOVE ORIGINAL VEHICLE PHOTO */

document.addEventListener("click",async e=>{

  const button=e.target.closest(
    "[data-removevehiclephoto]"
  );

  if(!button)return;

  if(button.dataset.removevehiclephoto!=="photo")
    return;

  const v=vehicle();

  if(!v)return;

  if(!confirm("Remove original vehicle photo?"))
    return;

  const previous=v.photo;

  v.photo="";

  try{

    await save();

    render();

  }catch(error){

    v.photo=previous;

    alert("Unable to remove image.");

  }

});

/* OPEN VEHICLE EDITOR FROM ODOMETER ACTION */

document.addEventListener("click",e=>{

  const button=e.target.closest(
    '[data-quick="Odometer"]'
  );

  if(!button)return;

  setTimeout(()=>{

    const editor=document.getElementById(
      "garageVehicleEditor"
    );

    if(editor){

      editor.open=true;

    }

    const form=document.getElementById(
      "vehicleForm"
    );

    form?.scrollIntoView({
      behavior:"smooth",
      block:"start"
    });

    form?.elements.km?.focus();

  },150);

});

/* ========================================
   DELETE VEHICLE
   ======================================== */

let premiumVehicleDeleting=false;

document.addEventListener("click",async e=>{

  const button=e.target.closest(
    "[data-deletevehicle]"
  );

  if(!button||premiumVehicleDeleting)return;

  const id=button.dataset.deletevehicle;

  const v=state.vehicles.find(
    x=>x.id===id
  );

  if(!v)return;

  const recordCount=state.records.filter(
    r=>r.vehicle===v.id
  ).length;

  const reminderCount=state.reminders.filter(
    r=>r.vehicle===v.id
  ).length;

  const confirmed=confirm(

    "Permanently delete "+v.name+"?\n\n"+

    "This will also delete:\n"+

    recordCount+" associated record(s)\n"+

    reminderCount+" maintenance reminder(s)\n"+

    "Associated photographs and receipts\n\n"+

    "All other vehicles and their records "+
    "will remain unchanged.\n\n"+

    "This action cannot be undone "+
    "without restoring a backup."

  );

  if(!confirmed)return;

  premiumVehicleDeleting=true;

  button.disabled=true;

  const previousState=state;

  const previousEditing=editing;

  const remainingVehicles=state.vehicles.filter(
    x=>x.id!==v.id
  );

  state={

    ...state,

    vehicles:remainingVehicles,

    records:state.records.filter(
      r=>r.vehicle!==v.id
    ),

    reminders:state.reminders.filter(
      r=>r.vehicle!==v.id
    ),

    selected:remainingVehicles.some(
      x=>x.id===state.selected
    )
      ?state.selected
      :remainingVehicles[0]?.id||""

  };

  try{

    await save();

  }catch(error){

    state=previousState;

    editing=previousEditing;

    premiumVehicleDeleting=false;

    button.disabled=false;

    alert(
      "Unable to delete vehicle: "+
      error.message
    );

    return;

  }

  editing=null;

  premiumVehicleDeleting=false;

  render();

  alert(
    v.name+" has been deleted successfully."
  );

});

// End of garage.js
