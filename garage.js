"use strict";

/* MY GARAGE 4.0 - PREMIUM VEHICLE MANAGEMENT */

function readDashboardPhoto(file){
  return new Promise((resolve,reject)=>{

    const reader=new FileReader();

    reader.onerror=()=>{
      reject(new Error("Unable to read vehicle image."));
    };

    reader.onload=()=>{

      const img=new Image();

      img.onerror=()=>{
        reject(new Error("Unsupported image format."));
      };

      img.onload=()=>{

        const canvas=document.createElement("canvas");

        const scale=Math.min(
          1,1600/Math.max(img.width,img.height)
        );

        canvas.width=Math.max(
          1,Math.round(img.width*scale)
        );

        canvas.height=Math.max(
          1,Math.round(img.height*scale)
        );

        const ctx=canvas.getContext("2d",{
          alpha:true
        });

        ctx.clearRect(
          0,0,canvas.width,canvas.height
        );

        ctx.drawImage(
          img,0,0,canvas.width,canvas.height
        );

        resolve(canvas.toDataURL("image/png"));
      };

      img.src=reader.result;
    };

    reader.readAsDataURL(file);
  });
}

function premiumVehicleList(){

  const current=vehicle();

  return state.vehicles.map(v=>`

    <div class="card">

      <div class="premium-row">

        <div class="icon-label">

          ${garageIcon("Garage",28)}

          <strong>${esc(v.name)}</strong>

        </div>

        ${current?.id===v.id?`
          <span class="status-badge badge-success">
            Selected
          </span>
        `:""}

      </div>

      ${imageOK(v.dashboardPhoto)?`

        <div class="vehicle-hero">
          <div class="vehicle-display">

            <img src="${esc(v.dashboardPhoto)}"
              alt="Dashboard vehicle image">

          </div>
        </div>

      `:imageOK(v.photo)?`

        <img class="vehicle-photo"
          style="margin-top:14px"
          src="${esc(v.photo)}"
          alt="Vehicle photo">

      `:""}

      <div class="metric">

        ${Number(v.km).toLocaleString()} km

      </div>

      ${v.vin?`

        <small>VIN</small>

        <p style="overflow-wrap:anywhere">
          ${esc(v.vin)}
        </p>

      `:""}

      ${current?.id!==v.id?`

        <button type="button"
          class="primary"
          data-vehicle="${esc(v.id)}">

          Select vehicle

        </button>

      `:""}

    </div>

  `).join("");
}

function premiumGarage(){

  const v=vehicle();

  return `

    <h1>My Vehicles</h1>

    <p class="muted">
      Manage your vehicle profiles,
      photographs and identification details.
    </p>

    ${premiumVehicleList()}

    <div class="card">

      <h2 class="icon-label">

        ${garageIcon("Edit",22)}

        ${v?"Vehicle details":"Add vehicle"}

      </h2>

      <form id="vehicleForm">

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

          Your original photograph for
          the Garage vehicle profile.

        </p>

        ${v&&imageOK(v.photo)?`

          <img class="vehicle-photo"
            src="${esc(v.photo)}"
            alt="Original vehicle photograph">

        `:""}

        <label>

          Select original photo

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

        <div style="
          border-top:1px solid var(--border);
          margin-top:24px;
          padding-top:20px">

          <h3 class="icon-label">

            ${garageIcon("Garage",23)}
            Dashboard Vehicle Image

          </h3>

          <p class="muted">

            Upload a background-free PNG
            for the premium Home dashboard.

          </p>

          ${v&&imageOK(v.dashboardPhoto)?`

            <div class="vehicle-hero">

              <div class="vehicle-display">

                <img src="${esc(v.dashboardPhoto)}"
                  alt="Transparent dashboard image">

              </div>

            </div>

          `:`

            <div style="
              text-align:center;
              padding:25px 10px;
              color:var(--muted);
              border:1px dashed var(--border);
              border-radius:14px">

              ${garageIcon("Garage",65)}

              <p>No dashboard image added</p>

            </div>

          `}

          <label>

            Select dashboard image

            <input type="file"
              name="dashboardPhoto"
              accept="image/png,image/webp,image/*">

          </label>

          <small>
            PNG transparency is preserved.
            Both images remain private
            and are included in backups.
          </small>

          ${v&&imageOK(v.dashboardPhoto)?`

            <p>

              <button type="button"
                class="danger"
                data-removevehiclephoto="dashboardPhoto">

                ${garageIcon("Delete",17)}
                Remove dashboard image

              </button>

            </p>

          `:""}

        </div>

        <button type="submit"
          class="primary"
          style="margin-top:22px">

          ${garageIcon("Check",20)}
          Save vehicle

        </button>

      </form>

    </div>

    ${v?`

      <button type="button"
        class="secondary primary"
        id="newVehicle">

        ${garageIcon("Plus",22)}
        Add another vehicle

      </button>

    `:""}

  `;
}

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

  const dashboardPhoto=d.get("dashboardPhoto");

  if(photo?.size){

    updated.photo=await readPhoto(photo);
  }

  if(dashboardPhoto?.size){

    updated.dashboardPhoto=
      await readDashboardPhoto(dashboardPhoto);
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

document.addEventListener("click",async e=>{

  const button=e.target.closest(
    "[data-removevehiclephoto]"
  );

  if(!button)return;

  const key=button.dataset.removevehiclephoto;

  if(!["photo","dashboardPhoto"].includes(key))
    return;

  const v=vehicle();

  if(!v)return;

  const label=key==="photo"
    ?"original vehicle photo"
    :"dashboard vehicle image";

  if(!confirm("Remove "+label+"?"))return;

  const previous=v[key];

  v[key]="";

  try{

    await save();
    render();

  }catch(error){

    v[key]=previous;

    alert("Unable to remove image.");
  }

});

// End of garage.js
