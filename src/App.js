import React, { useEffect, useState } from "react";

const API_URL = "https://prop-mgmt-api-1068119103755.us-central1.run.app";

function App() {
  const emptyProperty = {
    name: "",
    address: "",
    city: "",
    state: "",
    postal_code: "",
    property_type: "",
    tenant_name: "",
    monthly_rent: ""
  };

  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [income, setIncome] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [propertyForm, setPropertyForm] = useState(emptyProperty);
  const [editMode, setEditMode] = useState(false);
  const [message, setMessage] = useState("");

  const [incomeForm, setIncomeForm] = useState({
    amount: "",
    description: ""
  });

  const [expenseForm, setExpenseForm] = useState({
    amount: "",
    category: "",
    vendor: "",
    description: ""
  });

  const loadProperties = async () => {
    try {
      const res = await fetch(`${API_URL}/properties`);
      if (!res.ok) throw new Error("Failed to load properties");
      const data = await res.json();
      setProperties(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setMessage("Failed to load properties.");
      setProperties([]);
    }
  };

  const loadPropertyDetails = async (propertyId) => {
    try {
      const incomeRes = await fetch(`${API_URL}/properties/${propertyId}/income`);
      const expenseRes = await fetch(`${API_URL}/properties/${propertyId}/expenses`);

      if (!incomeRes.ok) throw new Error("Failed to load income");
      if (!expenseRes.ok) throw new Error("Failed to load expenses");

      const incomeData = await incomeRes.json();
      const expenseData = await expenseRes.json();

      setIncome(Array.isArray(incomeData) ? incomeData : []);
      setExpenses(Array.isArray(expenseData) ? expenseData : []);
    } catch (err) {
      console.error(err);
      setMessage("Failed to load income or expenses.");
      setIncome([]);
      setExpenses([]);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    if (selectedProperty) {
      loadPropertyDetails(selectedProperty.property_id);
    } else {
      setIncome([]);
      setExpenses([]);
    }
  }, [selectedProperty]);

  const handlePropertyChange = (e) => {
    setPropertyForm({ ...propertyForm, [e.target.name]: e.target.value });
  };

  const handleIncomeChange = (e) => {
    setIncomeForm({ ...incomeForm, [e.target.name]: e.target.value });
  };

  const handleExpenseChange = (e) => {
    setExpenseForm({ ...expenseForm, [e.target.name]: e.target.value });
  };

  const handleAddProperty = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/properties`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...propertyForm,
          monthly_rent: Number(propertyForm.monthly_rent)
        })
      });

      if (!res.ok) throw new Error("Failed to add property");

      setMessage("Property added successfully.");
      setPropertyForm(emptyProperty);
      await loadProperties();
    } catch (err) {
      console.error(err);
      setMessage("Failed to add property.");
    }
  };

  const startEdit = (property) => {
    setEditMode(true);
    setSelectedProperty(property);
    setPropertyForm({
      name: property.name || "",
      address: property.address || "",
      city: property.city || "",
      state: property.state || "",
      postal_code: property.postal_code || "",
      property_type: property.property_type || "",
      tenant_name: property.tenant_name || "",
      monthly_rent: property.monthly_rent || ""
    });
    setMessage("");
  };

  const cancelEdit = () => {
    setEditMode(false);
    setPropertyForm(emptyProperty);
    setMessage("");
  };

  const handleUpdateProperty = async (e) => {
    e.preventDefault();
    if (!selectedProperty) return;
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/properties/${selectedProperty.property_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...propertyForm,
          monthly_rent: Number(propertyForm.monthly_rent)
        })
      });

      if (!res.ok) throw new Error("Failed to update property");

      setMessage("Property updated successfully.");
      setEditMode(false);
      setPropertyForm(emptyProperty);

      await loadProperties();

      const refreshed = await fetch(`${API_URL}/properties/${selectedProperty.property_id}`);
      if (refreshed.ok) {
        const updatedProperty = await refreshed.json();
        setSelectedProperty(updatedProperty);
      }
    } catch (err) {
      console.error(err);
      setMessage("Failed to update property.");
    }
  };

  const handleDeleteProperty = async (propertyId) => {
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/properties/${propertyId}`, {
        method: "DELETE"
      });

      if (!res.ok) throw new Error("Failed to delete property");

      setMessage("Property deleted successfully.");

      if (selectedProperty && selectedProperty.property_id === propertyId) {
        setSelectedProperty(null);
      }

      await loadProperties();
    } catch (err) {
      console.error(err);
      setMessage("Failed to delete property.");
    }
  };

  const handleAddIncome = async (e) => {
    e.preventDefault();
    if (!selectedProperty) return;

    setMessage("");

    try {
      const res = await fetch(`${API_URL}/properties/${selectedProperty.property_id}/income`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: Number(incomeForm.amount),
          description: incomeForm.description
        })
      });

      if (!res.ok) throw new Error("Failed to add income");

      setMessage("Income added successfully.");
      setIncomeForm({ amount: "", description: "" });
      await loadPropertyDetails(selectedProperty.property_id);
    } catch (err) {
      console.error(err);
      setMessage("Failed to add income.");
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!selectedProperty) return;

    setMessage("");

    try {
      const res = await fetch(`${API_URL}/properties/${selectedProperty.property_id}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          amount: Number(expenseForm.amount),
          category: expenseForm.category,
          vendor: expenseForm.vendor,
          description: expenseForm.description
        })
      });

      if (!res.ok) throw new Error("Failed to add expense");

      setMessage("Expense added successfully.");
      setExpenseForm({
        amount: "",
        category: "",
        vendor: "",
        description: ""
      });
      await loadPropertyDetails(selectedProperty.property_id);
    } catch (err) {
      console.error(err);
      setMessage("Failed to add expense.");
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif", maxWidth: "1000px" }}>
      <h1>Property Management Dashboard</h1>

      {message && (
        <p style={{ fontWeight: "bold", marginBottom: "20px" }}>
          {message}
        </p>
      )}

      <h2>All Properties</h2>

      {properties.length === 0 ? (
        <p>No properties found.</p>
      ) : (
        <ul style={{ paddingLeft: "20px" }}>
          {properties.map((p) => (
            <li key={p.property_id} style={{ marginBottom: "20px" }}>
              <strong>{p.name}</strong><br />
              {p.address}<br />
              {p.city}, {p.state}<br />
              Tenant: {p.tenant_name || "N/A"}<br />
              Rent: ${p.monthly_rent}<br />
              <button onClick={() => setSelectedProperty(p)}>View Records</button>{" "}
              <button onClick={() => startEdit(p)}>Edit</button>{" "}
              <button onClick={() => handleDeleteProperty(p.property_id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}

      <h2>{editMode ? "Edit Property" : "Add New Property"}</h2>

      <form onSubmit={editMode ? handleUpdateProperty : handleAddProperty} style={{ marginBottom: "30px" }}>
        <div><input name="name" placeholder="Name" value={propertyForm.name} onChange={handlePropertyChange} /></div>
        <div><input name="address" placeholder="Address" value={propertyForm.address} onChange={handlePropertyChange} /></div>
        <div><input name="city" placeholder="City" value={propertyForm.city} onChange={handlePropertyChange} /></div>
        <div><input name="state" placeholder="State" value={propertyForm.state} onChange={handlePropertyChange} /></div>
        <div><input name="postal_code" placeholder="Postal Code" value={propertyForm.postal_code} onChange={handlePropertyChange} /></div>
        <div><input name="property_type" placeholder="Property Type" value={propertyForm.property_type} onChange={handlePropertyChange} /></div>
        <div><input name="tenant_name" placeholder="Tenant Name" value={propertyForm.tenant_name} onChange={handlePropertyChange} /></div>
        <div><input name="monthly_rent" placeholder="Monthly Rent" value={propertyForm.monthly_rent} onChange={handlePropertyChange} /></div>
        <button type="submit">{editMode ? "Save Changes" : "Add Property"}</button>
        {editMode && (
          <>
            {" "}
            <button type="button" onClick={cancelEdit}>Cancel</button>
          </>
        )}
      </form>

      {selectedProperty && (
        <div style={{ marginTop: "30px" }}>
          <h2>Records for {selectedProperty.name}</h2>

          <h3>Income</h3>
          <form onSubmit={handleAddIncome} style={{ marginBottom: "15px" }}>
            <input
              name="amount"
              placeholder="Income Amount"
              value={incomeForm.amount}
              onChange={handleIncomeChange}
            />{" "}
            <input
              name="description"
              placeholder="Income Description"
              value={incomeForm.description}
              onChange={handleIncomeChange}
            />{" "}
            <button type="submit">Add Income Record</button>
          </form>

          {income.length === 0 ? (
            <p>No income records.</p>
          ) : (
            <ul>
              {income.map((item) => (
                <li key={item.income_id}>
                  ${item.amount} — {item.date} — {item.description}
                </li>
              ))}
            </ul>
          )}

          <h3>Expenses</h3>
          <form onSubmit={handleAddExpense} style={{ marginBottom: "15px" }}>
            <input
              name="amount"
              placeholder="Expense Amount"
              value={expenseForm.amount}
              onChange={handleExpenseChange}
            />{" "}
            <input
              name="category"
              placeholder="Category"
              value={expenseForm.category}
              onChange={handleExpenseChange}
            />{" "}
            <input
              name="vendor"
              placeholder="Vendor"
              value={expenseForm.vendor}
              onChange={handleExpenseChange}
            />{" "}
            <input
              name="description"
              placeholder="Description"
              value={expenseForm.description}
              onChange={handleExpenseChange}
            />{" "}
            <button type="submit">Add Expense Record</button>
          </form>

          {expenses.length === 0 ? (
            <p>No expense records.</p>
          ) : (
            <ul>
              {expenses.map((item) => (
                <li key={item.expense_id}>
                  ${item.amount} — {item.date} — {item.category} — {item.vendor}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default App;