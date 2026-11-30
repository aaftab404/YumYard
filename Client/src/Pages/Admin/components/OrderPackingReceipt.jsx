import React from "react";

const OrderPackingReceipt = ({ order }) => {
  const handlePrintReceipt = () => {
    const receiptWindow = window.open("", "_blank");

    if (!receiptWindow) {
      alert("Please allow pop-ups to print the receipt.");
      return;
    }

    const escapeHTML = (value) =>
      String(value ?? "").replace(/[&<>"']/g, (char) => {
        const entities = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        };

        return entities[char];
      });

    const customerName =
      order.customer_name ||
      `${order.first_name || ""} ${order.last_name || ""}`.trim() ||
      "Customer";

    const itemsHTML = (order.items || [])
      .map(
        (item) => `
          <tr>
            <td>${escapeHTML(item.food_name)}</td>
            <td class="center">${escapeHTML(item.quantity)}</td>
            <td class="right">₹${Number(item.total_price || 0).toFixed(2)}</td>
          </tr>
        `
      )
      .join("");

    const address = [
      order.street,
      order.city,
      order.state,
      order.zip_code,
      order.country,
    ]
      .filter(Boolean)
      .map(escapeHTML)
      .join(", ");

    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>YumYard Receipt - Order #${escapeHTML(order.id)}</title>
          <meta name="viewport" content="width=device-width, initial-scale=1">

          <style>
            * { box-sizing: border-box; }

            body {
              font-family: Arial, sans-serif;
              max-width: 420px;
              margin: 25px auto;
              padding: 20px;
              color: #222;
            }

            .header {
              text-align: center;
              border-bottom: 2px dashed #aaa;
              padding-bottom: 15px;
            }

            h1 { color: #f97316; margin: 0; font-size: 30px; }
            .subtitle { font-size: 12px; color: #777; }

            .order-info {
              padding: 15px 0;
              border-bottom: 1px dashed #aaa;
              font-size: 13px;
              line-height: 1.8;
            }

            .section-title {
              font-weight: bold;
              margin: 18px 0 8px;
              font-size: 14px;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 13px;
            }

            th, td {
              padding: 10px 4px;
              border-bottom: 1px solid #eee;
            }

            th { text-align: left; }
            .center { text-align: center; }
            .right { text-align: right; }

            .summary {
              margin-top: 15px;
              padding-top: 12px;
              border-top: 1px dashed #aaa;
              font-size: 13px;
              line-height: 2;
            }

            .total {
              display: flex;
              justify-content: space-between;
              font-size: 19px;
              font-weight: bold;
              color: #ea580c;
              border-top: 1px solid #ddd;
              padding-top: 10px;
            }

            .address {
              font-size: 13px;
              line-height: 1.6;
              overflow-wrap: anywhere;
            }

            .footer {
              text-align: center;
              margin-top: 25px;
              padding-top: 15px;
              border-top: 2px dashed #aaa;
              font-size: 12px;
              color: #777;
            }

            @media print {
              body { margin: 0 auto; padding: 10px; }
            }
          </style>
        </head>

        <body>
          <div class="header">
            <h1>YumYard</h1>
            <p class="subtitle">FOOD ORDER PACKING RECEIPT</p>
          </div>

          <div class="order-info">
            <strong>Order ID:</strong> #${escapeHTML(order.id)}<br>
            <strong>Date:</strong> ${order.created_at
              ? escapeHTML(new Date(order.created_at).toLocaleString("en-IN"))
              : "Not available"}<br>
            <strong>Customer:</strong> ${escapeHTML(customerName)}<br>
            <strong>Order Status:</strong> ${escapeHTML(order.status || "Pending")}<br>
            <strong>Payment Method:</strong> ${escapeHTML(order.payment_method || "Not specified")}<br>
            <strong>Payment Status:</strong> ${escapeHTML(order.payment_status || "Pending")}
          </div>

          <p class="section-title">ORDER ITEMS</p>

          <table>
            <thead>
              <tr>
                <th>Food Item</th>
                <th class="center">Qty</th>
                <th class="right">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <div class="summary">
            <div>Subtotal: <span style="float:right">₹${Number(order.subtotal || 0).toFixed(2)}</span></div>
            <div>Delivery Fee: <span style="float:right">₹${Number(order.delivery_fee || 0).toFixed(2)}</span></div>

            <div class="total">
              <span>Total</span>
              <span>₹${Number(order.total_amount || 0).toFixed(2)}</span>
            </div>
          </div>

          <p class="section-title">DELIVERY ADDRESS</p>
          <p class="address">${address || "Not available"}</p>

          <div class="footer">
            <strong>Thank you for choosing YumYard!</strong>
            <p>Please check all items before sealing the package.</p>
          </div>

          <script>
            window.onload = () => window.print();
          <\/script>
        </body>
      </html>
    `);

    receiptWindow.document.close();
  };

  return (
    <button
      type="button"
      onClick={handlePrintReceipt}
      className="flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-100 sm:w-auto"
    >
      <span>🧾</span>
      Print Packing Receipt
    </button>
  );
};

export default OrderPackingReceipt;