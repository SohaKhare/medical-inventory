document.addEventListener("DOMContentLoaded", () => {
  const purchaseForm = document.getElementById("purchase-form");
  const purchaseTableBody = document.getElementById("purchase-table-body");

  const supplierSelect = document.getElementById("supplier_id");
  const medicineSelect = document.getElementById("medicine_id");

  const modal = document.getElementById("details-modal");
  const closeBtn = document.getElementById("close-modal-btn");

  purchaseForm.querySelector("#purchase_date").valueAsDate = new Date();

  // Load Dropdowns
  const loadDropdowns = async () => {
    try {
      const [sRes, mRes] = await Promise.all([
        fetch(`${API_URL}/suppliers`, { headers: getAuthHeaders() }),
        fetch(`${API_URL}/medicines`, { headers: getAuthHeaders() }),
      ]);

      if (sRes.ok) {
        const suppliers = await sRes.json();
        supplierSelect.innerHTML =
          '<option value="">-- Select Supplier --</option>';
        suppliers.forEach((s) => {
          supplierSelect.innerHTML += `<option value="${s.id}">${s.name}</option>`;
        });
      }
      if (mRes.ok) {
        const medicines = await mRes.json();
        medicineSelect.innerHTML =
          '<option value="">-- Select Medicine --</option>';
        medicines.forEach((m) => {
          medicineSelect.innerHTML += `<option value="${m.id}">${m.name}</option>`;
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadPurchases = async () => {
    try {
      const res = await fetch(`${API_URL}/purchases`, {
        headers: getAuthHeaders(),
      });
      if (res.status === 401) {
        window.location.href = "login.html";
        return;
      }
      const purchases = await res.json();
      renderTable(purchases);
    } catch (err) {
      console.error(err);
      showAlert("Failed to load purchases", "error");
    }
  };

  const renderTable = (purchases) => {
    purchaseTableBody.innerHTML = "";
    if (purchases.length === 0) {
      purchaseTableBody.innerHTML =
        '<tr><td colspan="4" style="text-align:center">No records found</td></tr>';
      return;
    }
    purchases.forEach((p) => {
      const row = document.createElement("tr");
      const dateStr = new Date(p.purchase_date).toISOString().split("T")[0];
      row.innerHTML = `
        <td>${dateStr}</td>
        <td><strong>${p.supplier_name || "Deleted Supplier"}</strong></td>
        <td>${p.total_amount}</td>
        <td class="actions-cell">
          <button class="btn btn-secondary view-btn" data-id="${p.id}">View Details</button>
          <button class="btn btn-danger delete-btn" data-id="${p.id}">Delete</button>
        </td>
      `;
      purchaseTableBody.appendChild(row);
    });

    document
      .querySelectorAll(".view-btn")
      .forEach((btn) => btn.addEventListener("click", handleView));
    document
      .querySelectorAll(".delete-btn")
      .forEach((btn) => btn.addEventListener("click", handleDelete));
  };

  purchaseForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      supplier_id: document.getElementById("supplier_id").value,
      purchase_date: document.getElementById("purchase_date").value,
      total_amount: parseFloat(document.getElementById("price").value),
      details: [
        {
          medicine_id: document.getElementById("medicine_id").value,
          quantity: parseInt(document.getElementById("quantity").value, 10),
          price: parseFloat(document.getElementById("price").value),
        },
      ],
    };

    try {
      const res = await fetch(`${API_URL}/purchases`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to record purchase");
      showAlert("Purchase recorded & Stock updated", "success");

      purchaseForm.reset();
      purchaseForm.querySelector("#purchase_date").valueAsDate = new Date();
      loadPurchases();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  const handleView = async (e) => {
    const id = e.target.getAttribute("data-id");
    try {
      const res = await fetch(`${API_URL}/purchases/${id}`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to load details");
      const data = await res.json();

      const content = document.getElementById("modal-content");
      document.getElementById("modal-title").textContent =
        `Purchase #${data.id} Details`;

      let html = `<p><strong>Supplier:</strong> ${data.supplier_name}</p>`;
      html += `<p><strong>Date:</strong> ${new Date(data.purchase_date).toLocaleDateString()}</p>`;
      html += `<hr style="margin: 1rem 0; border: none; border-top: 1px solid #ddd;" />`;
      html += `<table style="width:100%"><thead><tr><th>Medicine</th><th>Qty</th><th>Price</th></tr></thead><tbody>`;

      data.details.forEach((d) => {
        html += `<tr><td>${d.medicine_name}</td><td>${d.quantity}</td><td>$${d.price}</td></tr>`;
      });
      html += `</tbody></table>`;

      content.innerHTML = html;
      modal.style.display = "flex";
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  const handleDelete = async (e) => {
    if (
      !confirm(
        "Delete this purchase? Warning: Stock amounts are NOT reverted automatically.",
      )
    )
      return;
    const id = e.target.getAttribute("data-id");
    try {
      const res = await fetch(`${API_URL}/purchases/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to delete");
      showAlert("Purchase deleted", "success");
      loadPurchases();
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  closeBtn.addEventListener("click", () => {
    modal.style.display = "none";
  });

  loadDropdowns();
  loadPurchases();
});
