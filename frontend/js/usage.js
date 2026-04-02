document.addEventListener("DOMContentLoaded", () => {
  const usageForm = document.getElementById("usage-form");
  const usageTableBody = document.getElementById("usage-table-body");
  const medicineSelect = document.getElementById("medicine_id");

  usageForm.querySelector("#usage_date").valueAsDate = new Date();

  // Load Medicines
  const loadMedicines = async () => {
    try {
      const res = await fetch(`${API_URL}/medicines`, { headers: getAuthHeaders() });
      if (res.ok) {
        const medicines = await res.json();
        medicineSelect.innerHTML = '<option value="">-- Select Medicine --</option>';
        medicines.forEach(m => {
          // Display stock visually to help User
          medicineSelect.innerHTML += `<option value="${m.id}">${m.name} (Stock: ${m.stock})</option>`;
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadUsage = async () => {
    try {
      const res = await fetch(`${API_URL}/usage`, { headers: getAuthHeaders() });
      if (res.status === 401) {
        window.location.href = "login.html";
        return;
      }
      const usageLogs = await res.json();
      renderTable(usageLogs);
    } catch (err) {
      console.error(err);
      showAlert("Failed to load usage logs", "error");
    }
  };

  const renderTable = (logs) => {
    usageTableBody.innerHTML = "";
    if (logs.length === 0) {
      usageTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center">No records found</td></tr>';
      return;
    }
    logs.forEach((log) => {
      const row = document.createElement("tr");
      const dateStr = new Date(log.usage_date).toISOString().split("T")[0];
      row.innerHTML = `
        <td>${dateStr}</td>
        <td><strong>${log.medicine_name || 'Unknown'}</strong></td>
        <td>${log.quantity_used}</td>
        <td><span style="background:#e2e8f0; padding:0.2rem 0.5rem; border-radius:4px; font-size:0.85rem;">${log.department}</span></td>
      `;
      usageTableBody.appendChild(row);
    });
  };

  usageForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      medicine_id: document.getElementById("medicine_id").value,
      quantity_used: parseInt(document.getElementById("quantity_used").value, 10),
      department: document.getElementById("department").value,
      usage_date: document.getElementById("usage_date").value
    };

    try {
      const res = await fetch(`${API_URL}/usage`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.msg || "Failed to record usage");
      }
      
      showAlert("Usage recorded & Stock deducted", "success");
      
      usageForm.reset();
      usageForm.querySelector("#usage_date").valueAsDate = new Date();
      
      // Reload everything to update stock
      loadMedicines();
      loadUsage();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  loadMedicines();
  loadUsage();
});
