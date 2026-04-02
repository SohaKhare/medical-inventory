document.addEventListener("DOMContentLoaded", () => {
  const supplierForm = document.getElementById("supplier-form");
  const supplierTableBody = document.getElementById("supplier-table-body");
  const cancelBtn = document.getElementById("cancel-btn");

  const loadSuppliers = async () => {
    try {
      const res = await fetch(`${API_URL}/suppliers`, { headers: getAuthHeaders() });
      if (res.status === 401) {
        window.location.href = "login.html";
        return;
      }
      const suppliers = await res.json();
      renderTable(suppliers);
    } catch (err) {
      console.error(err);
      showAlert("Failed to load suppliers", "error");
    }
  };

  const renderTable = (suppliers) => {
    supplierTableBody.innerHTML = "";
    if (suppliers.length === 0) {
      supplierTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center">No suppliers found</td></tr>';
      return;
    }
    suppliers.forEach((s) => {
      const row = document.createElement("tr");
      const contactHTML = `
        <div>${s.email || 'N/A'}</div>
        <div style="font-size: 0.85rem; color: var(--text-muted)">${s.contact_no || 'N/A'}</div>
      `;
      const addressHTML = `
        ${s.street ? s.street + '<br>' : ''}
        ${s.city || ''} ${s.state || ''} ${s.pincode || ''}
      `;
      row.innerHTML = `
        <td><strong>${s.name}</strong></td>
        <td>${contactHTML}</td>
        <td>${addressHTML}</td>
        <td class="actions-cell">
          <button class="btn btn-secondary edit-btn" data-supplier='${JSON.stringify(s)}'>Edit</button>
          <button class="btn btn-danger delete-btn" data-id="${s.id}">Delete</button>
        </td>
      `;
      supplierTableBody.appendChild(row);
    });

    document.querySelectorAll(".edit-btn").forEach((btn) => btn.addEventListener("click", handleEdit));
    document.querySelectorAll(".delete-btn").forEach((btn) => btn.addEventListener("click", handleDelete));
  };

  supplierForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = document.getElementById("supplier-id").value;
    const isUpdate = id !== "";

    const payload = {
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      contact_no: document.getElementById("contact_no").value,
      street: document.getElementById("street").value,
      city: document.getElementById("city").value,
      state: document.getElementById("state").value,
      pincode: document.getElementById("pincode").value,
    };

    try {
      const url = isUpdate ? `${API_URL}/suppliers/${id}` : `${API_URL}/suppliers`;
      const res = await fetch(url, {
        method: isUpdate ? "PUT" : "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save supplier");
      showAlert(isUpdate ? "Supplier updated" : "Supplier added", "success");
      resetForm();
      loadSuppliers();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  const handleEdit = (e) => {
    const data = JSON.parse(e.target.getAttribute("data-supplier"));
    document.getElementById("form-title").textContent = "Edit Supplier";
    document.getElementById("supplier-id").value = data.id;
    document.getElementById("name").value = data.name;
    document.getElementById("email").value = data.email || '';
    document.getElementById("contact_no").value = data.contact_no || '';
    document.getElementById("street").value = data.street || '';
    document.getElementById("city").value = data.city || '';
    document.getElementById("state").value = data.state || '';
    document.getElementById("pincode").value = data.pincode || '';
    
    document.getElementById("submit-btn").textContent = "Update";
    cancelBtn.style.display = "inline-block";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (e) => {
    if (!confirm("Are you sure you want to delete this supplier?")) return;
    const id = e.target.getAttribute("data-id");
    try {
      const res = await fetch(`${API_URL}/suppliers/${id}`, { method: "DELETE", headers: getAuthHeaders() });
      if (!res.ok) throw new Error("Failed to delete");
      showAlert("Supplier deleted", "success");
      loadSuppliers();
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  cancelBtn.addEventListener("click", resetForm);

  function resetForm() {
    supplierForm.reset();
    document.getElementById("supplier-id").value = "";
    document.getElementById("form-title").textContent = "Add New Supplier";
    document.getElementById("submit-btn").textContent = "Add Supplier";
    cancelBtn.style.display = "none";
  }

  loadSuppliers();
});
