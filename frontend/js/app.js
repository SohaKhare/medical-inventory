document.addEventListener("DOMContentLoaded", () => {
  const medicineForm = document.getElementById("medicine-form");
  const medicineTableBody = document.getElementById("medicine-table-body");
  const searchInput = document.getElementById("search-input");
  const logoutBtn = document.getElementById("logout-btn");
  const cancelBtn = document.getElementById("cancel-btn");
  const userDisplay = document.getElementById("user-display");

  // Set user context
  const user = JSON.parse(localStorage.getItem("user"));
  if (user) {
    if (userDisplay) userDisplay.textContent = `Welcome, ${user.username}`;
  }

  // Logout
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "login.html";
    });
  }

  // Fetch and display medicines
  const loadMedicines = async (query = "") => {
    try {
      const url = query
        ? `${API_URL}/medicines/search/${query}`
        : `${API_URL}/medicines`;
      const res = await fetch(url, { headers: getAuthHeaders() });

      if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        return;
      }

      const medicines = await res.json();
      renderTable(medicines);
    } catch (err) {
      console.error("Error fetching medicines", err);
      showAlert("Failed to load medicines from the server", "error");
    }
  };

  const renderTable = (medicines) => {
    medicineTableBody.innerHTML = "";

    if (medicines.length === 0) {
      medicineTableBody.innerHTML =
        '<tr><td colspan="8" style="text-align:center">No medicines found</td></tr>';
      return;
    }

    medicines.forEach((m) => {
      // Date formatting purely for display:
      const dateStr = new Date(m.expiry).toISOString().split("T")[0];
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${m.id}</td>
        <td><strong>${m.name}</strong></td>
        <td>${m.category}</td>
        <td>${m.manufacturer}</td>
        <td>${dateStr}</td>
        <td>${m.stock}</td>
        <td>${m.price}</td>
        <td class="actions-cell">
          <button class="btn btn-secondary edit-btn" data-id="${m.id}" data-medicine='${JSON.stringify(m)}'>Edit</button>
          <button class="btn btn-danger delete-btn" data-id="${m.id}">Delete</button>
        </td>
      `;
      medicineTableBody.appendChild(row);
    });

    // Attach event listeners newly generated buttons
    document.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", handleEditClick);
    });
    document.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", handleDeleteClick);
    });
  };

  // Add / Update logic
  medicineForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("medicine-id").value;
    const isUpdate = id !== "";

    const payload = {
      name: document.getElementById("name").value,
      category: document.getElementById("category").value,
      manufacturer: document.getElementById("manufacturer").value,
      expiry: document.getElementById("expiry").value,
      stock: parseInt(document.getElementById("stock").value, 10),
      price: parseFloat(document.getElementById("price").value),
    };

    try {
      const method = isUpdate ? "PUT" : "POST";
      const url = isUpdate
        ? `${API_URL}/medicines/${id}`
        : `${API_URL}/medicines`;

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save medicine");

      showAlert(
        isUpdate
          ? "Medicine updated successfully"
          : "Medicine added successfully",
        "success",
      );

      resetForm();
      loadMedicines();
    } catch (err) {
      showAlert(err.message, "error");
    }
  });

  const handleEditClick = (e) => {
    const data = JSON.parse(e.target.getAttribute("data-medicine"));

    document.getElementById("form-title").textContent = "Edit Medicine";
    document.getElementById("medicine-id").value = data.id;
    document.getElementById("name").value = data.name;
    document.getElementById("category").value = data.category;
    document.getElementById("manufacturer").value = data.manufacturer;
    // Format date for date input (YYYY-MM-DD format):
    const dateStr = new Date(data.expiry).toISOString().split("T")[0];
    document.getElementById("expiry").value = dateStr;
    document.getElementById("stock").value = data.stock;
    document.getElementById("price").value = data.price;

    document.getElementById("submit-btn").textContent = "Update";
    cancelBtn.style.display = "inline-block";

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteClick = async (e) => {
    if (!confirm("Are you sure you want to delete this record?")) return;

    const id = e.target.getAttribute("data-id");

    try {
      const res = await fetch(`${API_URL}/medicines/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!res.ok) throw new Error("Failed to delete medicine");

      showAlert("Medicine deleted successfully", "success");
      loadMedicines();
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  cancelBtn.addEventListener("click", () => {
    resetForm();
  });

  const resetForm = () => {
    medicineForm.reset();
    document.getElementById("medicine-id").value = "";
    document.getElementById("form-title").textContent = "Add New Medicine";
    document.getElementById("submit-btn").textContent = "Add Medicine";
    cancelBtn.style.display = "none";
  };

  // Search
  searchInput.addEventListener("keyup", (e) => {
    const val = e.target.value.trim();
    loadMedicines(val);
  });

  // Initial Load
  loadMedicines();
});
