"use strict";

const garageIcons = {
  Home: `
    <path d="M3 11 12 3l9 8"/>
    <path d="M5 10v11h5v-7h4v7h5V10"/>
  `,

  Garage: `
    <path d="M3 12 5 7h9l2 5v6H3z"/>
    <path d="M3 12h13"/>
    <path d="M5 18v2m9-2v2"/>
    <path d="M6 15h1m5 0h1"/>
    <path d="M8 4h10l3 5v7h-3"/>
  `,

  Maintenance: `
    <path d="M3 9h4l3-3h7l3 4h2v8h-4l-3 2H8l-3-4H3Z"/>
    <path d="M1 10v6"/>
    <path d="M11 3h6m-3 0v3"/>
    <path d="M7 11h4"/>
  `,

  Fuel: `
    <rect x="3" y="3" width="11" height="18" rx="2"/>
    <path d="M6 6h5v5H6z"/>
    <path d="M14 13h2a2 2 0 0 1 2 2v3a2 2 0 0 0 4 0V9l-4-4"/>
    <path d="M19 6v4h3M2 21h13"/>
  `,

  Care: `
    <path d="M12 3c0 5-4 9-9 9 5 0 9 4 9 9 0-5 4-9 9-9-5 0-9-4-9-9Z"/>
    <path d="M20 2v4m-2-2h4"/>
  `,

  Expenses: `
    <path d="M3 5h15a3 3 0 0 1 3 3v12H3z"/>
    <path d="M3 5l14-3v3"/>
    <path d="M21 11h-5a2.5 2.5 0 0 0 0 5h5"/>
    <path d="M17 13.5h.01"/>
  `,

  Settings: `
    <path d="M9 3h6l.5 3 2 1.2 2.8-1 2 3.5-2.2 2v2.5l2.2 2-2 3.5-2.8-1-2 1.2-.5 3H9l-.5-3-2-1.2-2.8 1-2-3.5 2.2-2v-2.5l-2.2-2 2-3.5 2.8 1 2-1.2z"/>
    <circle cx="12" cy="12" r="3"/>
  `,

  Wash: `
    <path d="M3 13l3-5h12l3 5v6H3z"/>
    <path d="M3 13h18M6 19v2m12-2v2"/>
    <path d="M6 4l1-2m5 3V2m5 2-1-2"/>
  `,

  Interior: `
    <path d="M7 3h4v7l7 3v4h-8L6 9z"/>
    <path d="M5 21h15"/>
  `,

  Exterior: `
    <path d="M3 12 6 6h12l3 6v7H3z"/>
    <path d="M3 12h18M6 19v2m12-2v2"/>
    <path d="M6 15h2m8 0h2"/>
  `,

  Shopping: `
    <path d="M4 7h16l1 14H3z"/>
    <path d="M8 7V5a4 4 0 0 1 8 0v2"/>
  `,

  Ceramic: `
    <path d="M12 2 21 6v7q-1 5-9 9-8-4-9-9V6z"/>
    <path d="m8 12 3 3 5-6"/>
  `,

  Glass: `
    <path d="M5 5h14l3 14H2z"/>
    <path d="m6 17 7-8"/>
  `,

  Bell: `
    <path d="M5 17h14l-2-4V8a5 5 0 0 0-10 0v5z"/>
    <path d="M10 21h4"/>
  `,

  Plus: `
    <path d="M12 5v14M5 12h14"/>
  `,

  Edit: `
    <path d="m4 16 12-12 4 4L8 20H4z"/>
    <path d="m14 6 4 4"/>
  `,

  Delete: `
    <path d="M4 6h16M9 6V3h6v3"/>
    <path d="m6 6 1 15h10l1-15"/>
    <path d="M10 10v7m4-7v7"/>
  `,

  Chevron: `
    <path d="m9 5 7 7-7 7"/>
  `,

  Odometer: `
    <path d="M3 19a10 10 0 1 1 18 0"/>
    <path d="m12 14 5-6"/>
    <path d="M5 12h2m10 0h2M12 4v2"/>
    <circle cx="12" cy="14" r="1.5"/>
  `,

  Oil: `
    <path d="M3 10h12l5-4 2 3-7 8H4Z"/>
    <path d="M7 10V6h6v4"/>
    <path d="M21 13c-3 4-3 6 0 6s3-2 0-6Z"/>
  `,

  Calendar: `
    <rect x="3" y="5" width="18" height="16" rx="3"/>
    <path d="M7 3v4m10-4v4M3 10h18"/>
  `,

  Backup: `
    <path d="M12 3v12m-5-5 5 5 5-5"/>
    <path d="M4 16v5h16v-5"/>
  `,

  Photo: `
    <rect x="3" y="3" width="18" height="18" rx="3"/>
    <circle cx="8" cy="8" r="2"/>
    <path d="m3 17 6-5 4 4 3-3 5 5"/>
  `,

  Check: `
    <path d="m5 12 4 4L19 6"/>
  `,

  Close: `
    <path d="m6 6 12 12M18 6 6 18"/>
  `
};

function garageIcon(name,size=24){

  const key=name==="Service"
    ?"Maintenance":name;

  const shape=garageIcons[key]||
    garageIcons.Care;

  const width=Math.max(
    12,Math.min(96,Number(size)||24)
  );

  return `
    <svg
      class="garage-icon"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="${width}"
      height="${width}"
      fill="none"
      stroke="currentColor"
      stroke-width="1.65"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true">
      ${shape}
    </svg>
  `;
}

// End of icons.js
