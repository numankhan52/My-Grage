"use strict";

/* MY GARAGE 4.0 - PREMIUM PHOTO VIEWER */

let premiumPhotoList=[];
let premiumPhotoIndex=0;
let premiumPhotoZoom=1;
let premiumPhotoStartX=0;
let premiumPhotoFocus=null;
let premiumPhotoOverflow="";

function premiumPhotos(items=[],editable=false){

  const list=(items||[]).filter(imageOK);

  if(!list.length)return "";

  return `
    <div class="photo-gallery"
      data-photo-gallery>

      ${list.map((src,index)=>`

        <div style="position:relative">

          <button type="button"
            data-viewphoto="${index}"
            aria-label="View photo ${index+1}"
            style="
              padding:0;
              border:0;
              background:transparent">

            <img class="thumbnail"
              src="${esc(src)}"
              alt="Attachment ${index+1}"
              loading="lazy">

          </button>

          ${editable?`

            <button type="button"
              class="danger"
              data-removeattachment="${index}"
              aria-label="Remove photo ${index+1}"
              style="
                position:absolute;
                top:0;
                right:0;
                padding:5px;
                border-radius:50%">

              ${garageIcon("Close",15)}

            </button>

          `:""}

        </div>

      `).join("")}

    </div>
  `;
}

function premiumPhotoViewer(){

  return `

    <div id="premiumPhotoViewer"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      style="
        position:fixed;
        inset:0;
        z-index:1000;
        background:#101012;
        color:white;
        display:flex;
        flex-direction:column;
        padding:
          calc(12px + env(safe-area-inset-top))
          12px
          calc(12px + env(safe-area-inset-bottom))">

      <div class="premium-row">

        <button type="button"
          id="closePhotoViewer"
          aria-label="Close photo viewer">

          ${garageIcon("Close",22)}

        </button>

        <strong id="premiumPhotoCounter">
          Photo
        </strong>

        <button type="button"
          id="resetPhotoZoom"
          aria-label="Reset zoom">

          100%

        </button>

      </div>

      <div id="premiumPhotoStage"
        style="
          flex:1;
          min-height:0;
          overflow:auto;
          position:relative;
          margin:15px 0;
          touch-action:pan-x pan-y">

        <div id="premiumPhotoCanvas"
          style="
            min-width:100%;
            min-height:100%;
            display:grid;
            place-items:center">

          <img id="premiumViewerImage"
            alt="Full-size attachment"
            style="
              display:block;
              max-width:none;
              width:100%;
              object-fit:contain">

        </div>

      </div>

      <div style="
        display:flex;
        justify-content:center;
        gap:8px;
        flex-wrap:wrap">

        <button type="button"
          id="previousPhoto">

          Previous

        </button>

        <button type="button"
          id="zoomPhotoOut"
          aria-label="Zoom out">

          −

        </button>

        <button type="button"
          id="zoomPhotoIn"
          aria-label="Zoom in">

          +

        </button>

        <button type="button"
          id="nextPhoto">

          Next

        </button>

      </div>

      <p style="
        text-align:center;
        color:#b5b5bd;
        font-size:12px">

        Swipe to browse photos at 100% zoom

      </p>

    </div>
  `;
}

function updatePremiumPhoto(){

  const img=$("premiumViewerImage");
  const stage=$("premiumPhotoStage");
  const canvas=$("premiumPhotoCanvas");

  if(!img||!stage||!canvas||
     !premiumPhotoList.length)return;

  img.src=premiumPhotoList[premiumPhotoIndex];

  canvas.style.width=
    premiumPhotoZoom*100+"%";

  img.style.width="100%";

  img.style.maxHeight=
    premiumPhotoZoom===1
      ?stage.clientHeight+"px"
      :"none";

  $("premiumPhotoCounter").textContent=
    (premiumPhotoIndex+1)+
    " of "+premiumPhotoList.length;

  $("resetPhotoZoom").textContent=
    Math.round(premiumPhotoZoom*100)+"%";

  $("previousPhoto").disabled=
    premiumPhotoIndex===0;

  $("nextPhoto").disabled=
    premiumPhotoIndex>=premiumPhotoList.length-1;

  $("zoomPhotoOut").disabled=
    premiumPhotoZoom<=1;

  $("zoomPhotoIn").disabled=
    premiumPhotoZoom>=4;
}

function openPremiumPhotoViewer(items,index=0){

  const list=(items||[]).filter(imageOK);

  if(!list.length)return;

  if($("premiumPhotoViewer")){
    closePremiumPhotoViewer();
  }

  premiumPhotoFocus=document.activeElement;
  premiumPhotoOverflow=document.body.style.overflow;

  premiumPhotoList=list;

  premiumPhotoIndex=Math.max(
    0,Math.min(list.length-1,Number(index)||0)
  );

  premiumPhotoZoom=1;

  document.body.insertAdjacentHTML(
    "beforeend",
    premiumPhotoViewer()
  );

  document.body.style.overflow="hidden";

  updatePremiumPhoto();

  $("closePhotoViewer").focus();

  const stage=$("premiumPhotoStage");

  stage.addEventListener("touchstart",e=>{

    premiumPhotoStartX=e.changedTouches[0].clientX;

  },{passive:true});

  stage.addEventListener("touchend",e=>{

    if(premiumPhotoZoom!==1)return;

    const endX=e.changedTouches[0].clientX;
    const difference=endX-premiumPhotoStartX;

    if(Math.abs(difference)<65)return;

    if(difference<0){

      changePremiumPhoto(1);

    }else{

      changePremiumPhoto(-1);

    }

  },{passive:true});
}

function closePremiumPhotoViewer(){

  $("premiumPhotoViewer")?.remove();

  document.body.style.overflow=
    premiumPhotoOverflow;

  premiumPhotoList=[];
  premiumPhotoIndex=0;
  premiumPhotoZoom=1;

  premiumPhotoFocus?.focus();
  premiumPhotoFocus=null;
}

function changePremiumPhoto(direction){

  premiumPhotoIndex=Math.max(
    0,
    Math.min(
      premiumPhotoList.length-1,
      premiumPhotoIndex+direction
    )
  );

  premiumPhotoZoom=1;

  updatePremiumPhoto();

  const stage=$("premiumPhotoStage");

  if(stage){
    stage.scrollTop=0;
    stage.scrollLeft=0;
  }
}

function changePremiumPhotoZoom(amount){

  premiumPhotoZoom=Math.max(
    1,Math.min(4,premiumPhotoZoom+amount)
  );

  updatePremiumPhoto();
}

function removePremiumAttachment(button){

  if(!editing||
     !Array.isArray(editing.photos))return;

  const index=Number(
    button.dataset.removeattachment
  );

  if(!Number.isInteger(index)||
     index<0||
     index>=editing.photos.length)return;

  if(!confirm(
    "Remove this attachment when the record is saved?"
  ))return;

  editing={
    ...editing,
    photos:editing.photos.filter(
      (_,i)=>i!==index
    )
  };

  const gallery=button.closest(
    "[data-photo-gallery]"
  );

  if(gallery){

    gallery.outerHTML=premiumPhotos(
      editing.photos,true
    );
  }
}

document.addEventListener("click",e=>{

  const b=e.target.closest("button");

  if(!b)return;

  if(b.dataset.viewphoto!==undefined){

    const gallery=b.closest(
      "[data-photo-gallery]"
    );

    if(!gallery)return;

    const items=Array.from(
      gallery.querySelectorAll("img")
    ).map(img=>img.getAttribute("src"));

    openPremiumPhotoViewer(
      items,Number(b.dataset.viewphoto)
    );
  }

  if(b.id==="closePhotoViewer"){

    closePremiumPhotoViewer();
  }

  if(b.id==="previousPhoto"){

    changePremiumPhoto(-1);
  }

  if(b.id==="nextPhoto"){

    changePremiumPhoto(1);
  }

  if(b.id==="zoomPhotoIn"){

    changePremiumPhotoZoom(0.5);
  }

  if(b.id==="zoomPhotoOut"){

    changePremiumPhotoZoom(-0.5);
  }

  if(b.id==="resetPhotoZoom"){

    premiumPhotoZoom=1;

    updatePremiumPhoto();
  }

  if(b.dataset.removeattachment!==undefined){

    removePremiumAttachment(b);
  }

});

document.addEventListener("keydown",e=>{

  const viewer=$("premiumPhotoViewer");

  if(!viewer)return;

  if(e.key==="Escape"){

    closePremiumPhotoViewer();
  }

  if(e.key==="ArrowLeft"){

    changePremiumPhoto(-1);
  }

  if(e.key==="ArrowRight"){

    changePremiumPhoto(1);
  }

  if(e.key==="Tab"){

    const buttons=Array.from(
      viewer.querySelectorAll(
        "button:not(:disabled)"
      )
    );

    const first=buttons[0];
    const last=buttons[buttons.length-1];

    if(e.shiftKey&&document.activeElement===first){

      e.preventDefault();
      last?.focus();

    }else if(!e.shiftKey&&
             document.activeElement===last){

      e.preventDefault();
      first?.focus();
    }
  }

});

// End of photos.js
