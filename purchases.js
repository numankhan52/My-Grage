"use strict";

const PURCHASE_CATEGORY = "Detailing Products & Accessories";

function purchaseRow(item = {}) {
  return `<div class="card purchase-item"
    style="border:1px solid var(--border)">

    <label>Product brand and name
      <input class="item-name" type="text"
        value="${esc(item.name || "")}"
        placeholder="Brand and product name" required>
    </label>

    <label>Size / volume
      <input class="item-size" type="text"
        value="${esc(item.size || "")}"
        placeholder="500 ml, 1 L, 16 x 16 in">
    </label>

    <div class="grid">
      <label>Quantity
        <input class="item-qty" type="number"
          min="1" step="1"
          value="${esc(item.qty ?? 1)}" required>
      </label>

      <label>Unit price (CAD)
        <input class="item-price" type="number"
          min="0" step="0.01"
          value="${esc(item.price ?? "")}">
      </label>
    </div>

    <p>Line total:
      <strong class="item-total">$0.00</strong>
    </p>

    <button type="button"
      class="danger remove-purchase-item">
      Remove product
    </button>
  </div>`;
}

function purchaseFields(r = {}) {
  const p = r.purchase || {};
  const items = p.items?.length ? p.items : [{}];

  return `<div id="purchaseFields" hidden>

    <h3>Purchase information</h3>

    ${field("retailer","Purchased from",
      "text",p.retailer || "")}

    ${field("invoice","Order / invoice number",
      "text",p.invoice || "")}

    <h3>Products purchased</h3>

    <div id="purchaseItems">
      ${items.map(purchaseRow).join("")}
    </div>

    <button type="button" id="addPurchaseItem"
      class="primary">
      + Add another product
    </button>

    <h3 style="margin-top:24px">
      Purchase cost summary
    </h3>

    ${field("discount","Discount (CAD)",
      "number",p.discount ?? 0,
      'min="0" step="0.01"')}

    ${field("shipping","Shipping (CAD)",
      "number",p.shipping ?? 0,
      'min="0" step="0.01"')}

    ${field("taxRate","HST rate (%)",
      "number",p.taxRate ?? 13,
      'min="0" max="100" step="0.01"')}

    <div class="card"
      style="border:1px solid var(--border)">

      <p>Subtotal:
        <strong id="purchaseSubtotal">$0.00</strong>
      </p>

      <p>Discount:
        <strong id="purchaseDiscount">$0.00</strong>
      </p>

      <p>Shipping:
        <strong id="purchaseShipping">$0.00</strong>
      </p>

      <p>HST:
        <strong id="purchaseTax">$0.00</strong>
      </p>

      <hr>

      <p>Grand total (CAD)</p>
      <div class="metric green"
        id="purchaseGrandTotal">$0.00</div>
    </div>

    ${field("invoiceTotal",
      "Actual invoice total (optional override)",
      "number",p.invoiceTotal ?? "",
      'min="0" step="0.01"')}

    <small class="muted">
      Leave blank to use the automatically
      calculated grand total.
      Enter 0% HST if no tax was charged.
    </small>
  </div>`;
}

function purchaseNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function purchaseRound(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function calculatePurchase() {
  const box = $("purchaseFields");
  if (!box) return null;

  const form = $("recordForm");

  const items = Array.from(
    box.querySelectorAll(".purchase-item")
  ).map(row => {
    const name = row.querySelector(".item-name").value.trim();
    const size = row.querySelector(".item-size").value.trim();
    const qty = purchaseNumber(
      row.querySelector(".item-qty").value
    );

    const priceInput = row.querySelector(".item-price").value;
    const price = priceInput === ""
      ? null : purchaseNumber(priceInput);

    const lineTotal = purchaseRound(qty * (price ?? 0));

    row.querySelector(".item-total").textContent =
      money(lineTotal);

    return {name,size,qty,price,lineTotal};
  });

  const subtotal = purchaseRound(
    items.reduce((sum,item) => sum + item.lineTotal,0)
  );

  const discount = purchaseNumber(
    form.elements.discount.value
  );

  const shipping = purchaseNumber(
    form.elements.shipping.value
  );

  const taxRate = Math.min(100,purchaseNumber(
    form.elements.taxRate.value
  ));

  const taxable = purchaseRound(
    Math.max(0,subtotal-discount)+shipping
  );

  const tax = purchaseRound(taxable * taxRate / 100);
  const calculatedTotal = purchaseRound(taxable + tax);

  const override = form.elements.invoiceTotal.value;

  const invoiceTotal = override === ""
    ? null : purchaseRound(purchaseNumber(override));

  const grandTotal = invoiceTotal ?? calculatedTotal;

  $("purchaseSubtotal").textContent = money(subtotal);
  $("purchaseDiscount").textContent = money(discount);
  $("purchaseShipping").textContent = money(shipping);
  $("purchaseTax").textContent = money(tax);
  $("purchaseGrandTotal").textContent = money(grandTotal);

  return {
    retailer:form.elements.retailer.value.trim(),
    invoice:form.elements.invoice.value.trim(),
    items,
    subtotal,
    discount,
    shipping,
    taxRate,
    tax,
    calculatedTotal,
    invoiceTotal,
    grandTotal
  };
}

function updatePurchaseFields() {
  const f = $("recordForm");
  const box = $("purchaseFields");

  if (!f || !box) return;

  const isPurchase =
    f.elements.category.value === PURCHASE_CATEGORY;

  box.hidden = !isPurchase;

  box.querySelectorAll("input,button").forEach(el => {
    el.disabled = !isPurchase;
  });

  const names = [
    "km","custom","method","product",
    "parts","labour","months","interval"
  ];

  if (isPurchase) {
    names.forEach(name => {
      const input = f.elements[name];
      if (!input) return;

      const label = input.closest("label");
      if (label) label.hidden = true;
      input.disabled = true;
    });

    calculatePurchase();
  } else {
    ["km","method"].forEach(name => {
      const input = f.elements[name];
      if (!input) return;

      const label = input.closest("label");
      if (label) label.hidden = false;
      input.disabled = false;
    });
  }
}

function purchaseDetails(r) {
  const p = r.purchase;
  if (!p) return "";

  return `<details style="margin:15px 0">
    <summary>
      View purchase details
      (${p.items?.length || 0} product entries)
    </summary>

    <p>Purchased from: ${esc(p.retailer)}</p>
    <p>Invoice: ${esc(p.invoice)}</p>

    ${(p.items || []).map(item => `
      <div style="padding:12px 0;
        border-bottom:1px solid var(--border)">
        <strong>${esc(item.name)}</strong>
        <p>${esc(item.size)}</p>
        <p>Quantity: ${Number(item.qty)}</p>
        <p>Unit price: ${item.price == null
          ? "Not recorded" : money(item.price)}</p>
        <p>Line total: ${money(item.lineTotal)}</p>
      </div>
    `).join("")}

    <p>Subtotal: ${money(p.subtotal)}</p>
    <p>Discount: ${money(p.discount)}</p>
    <p>Shipping: ${money(p.shipping)}</p>
    <p>HST (${Number(p.taxRate)}%): ${money(p.tax)}</p>

    <h3>Grand total: ${money(p.grandTotal)}</h3>

    ${p.invoiceTotal != null
      ? "<small>Actual invoice total used</small>"
      : ""}
  </details>`;
}

document.addEventListener("click",event => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.id === "addPurchaseItem") {
    $("purchaseItems").insertAdjacentHTML(
      "beforeend",purchaseRow()
    );

    calculatePurchase();
  }

  if (button.classList.contains("remove-purchase-item")) {
    const items = $("purchaseItems");

    if (items.querySelectorAll(".purchase-item").length <= 1) {
      alert("Keep at least one product entry.");
      return;
    }

    button.closest(".purchase-item").remove();
    calculatePurchase();
  }
});

document.addEventListener("input",event => {
  if (event.target.closest("#purchaseFields")) {
    calculatePurchase();
  }
});

// End of purchases.js
