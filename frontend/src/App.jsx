import { useEffect, useState } from "react";
import "./App.css";
import AIChat from "./AIChat";




const API = "http://127.0.0.1:8000";

const menu = [
  { id: "dashboard", icon: "▦", label: "Dashboard" },
  { id: "donation", icon: "＋", label: "New Donation" },
  { id: "history", icon: "▤", label: "Donation History" },
  { id: "festivals", icon: "🪔", label: "Festivals" },
  { id: "volunteers", icon: "♙", label: "Volunteers" },

  {
  id: "expenses",
  icon: "₹",
  label: "Temple Expenses"
},
  { id: "reports", icon: "▥", label: "Reports" },
  { id: "ai", icon: "🤖", label: "AI Assistant" },
];

const emptyFestival = {
  festival_name: "",
  festival_name_tamil: "",
  festival_date: "",
  description: "",
  location: "",
  status: "Upcoming",
};


const emptyVolunteer = {
  volunteer_name: "",
  mobile_number: "",
  address: "",
  responsibility: "",
  joining_date: new Date().toISOString().slice(0, 10),
  status: "Active",
};

const emptyDonation = {
  donor_name: "",
  mobile_number: "",
  donation_category: "General Donation",
  amount: "",
  payment_mode: "Cash",
};

function App() {
  const [page, setPage] = useState("dashboard");

  // MAIN DATA
  const [donations, setDonations] = useState([]);
  const [festivals, setFestivals] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const emptyExpense = {
  title: "",
  category: "Maintenance",
  amount: "",
  payment_mode: "Cash",
  expense_date: new Date().toISOString().split("T")[0],
  description: "",
};

const [expenses, setExpenses] = useState([]);
const [expenseForm, setExpenseForm] = useState({
  ...emptyExpense,
});
  const [summary, setSummary] = useState({});

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // DONATION
  const [form, setForm] = useState(emptyDonation);

  // FESTIVAL
  const [festivalForm, setFestivalForm] = useState(emptyFestival);
  const [editingFestival, setEditingFestival] = useState(null);
  const [festivalSaving, setFestivalSaving] = useState(false);
  const [festivalSearch, setFestivalSearch] = useState("");
  const [festivalStatusFilter, setFestivalStatusFilter] = useState("All");

  // VOLUNTEER
  const [volunteerForm, setVolunteerForm] = useState(emptyVolunteer);
  const [editingVolunteer, setEditingVolunteer] = useState(null);
  const [volunteerSaving, setVolunteerSaving] = useState(false);
  const [volunteerSearch, setVolunteerSearch] = useState("");
  const [volunteerStatusFilter, setVolunteerStatusFilter] = useState("All");

  // =====================================
  // LOAD ALL DATA
  // =====================================

  async function loadData() {
  try {
    const [
      summaryResponse,
      donationResponse,
      festivalResponse,
      volunteerResponse,
      expenseResponse,
    ] = await Promise.all([
      fetch(`${API}/donations/dashboard/summary`),
      fetch(`${API}/donations/`),
      fetch(`${API}/festivals/`),
      fetch(`${API}/volunteers/`),
      fetch(`${API}/expenses/`),
    ]);

    if (
      !summaryResponse.ok ||
      !donationResponse.ok ||
      !festivalResponse.ok ||
      !volunteerResponse.ok ||
      !expenseResponse.ok
    ) {
      throw new Error("Backend API error");
    }

    const summaryData = await summaryResponse.json();
    const donationData = await donationResponse.json();
    const festivalData = await festivalResponse.json();
    const volunteerData = await volunteerResponse.json();
    const expenseData = await expenseResponse.json();

    setSummary(summaryData.dashboard || summaryData);

    setDonations(
      Array.isArray(donationData)
        ? donationData
        : donationData.donations || []
    );

    setFestivals(
      Array.isArray(festivalData) ? festivalData : []
    );

    setVolunteers(
      Array.isArray(volunteerData) ? volunteerData : []
    );

    setExpenses(
      Array.isArray(expenseData)
        ? expenseData
        : expenseData.expenses || []
    );

    setMessage("");

  } catch (error) {
    console.error(error);
    setMessage("Backend connection failed. Please check the server.");

  } finally {
    setLoading(false);
  }
}

useEffect(() => {
  loadData();
}, []);
// =====================================
// EXPENSE MANAGEMENT
// =====================================

async function submitExpense(e) {
  e.preventDefault();
  setMessage("");

  try {
    const response = await fetch(`${API}/expenses/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        expense_title: expenseForm.title,
        expense_category: expenseForm.category,
        amount: Number(expenseForm.amount),
        payment_mode: expenseForm.payment_mode,
        expense_date: expenseForm.expense_date,
        description: expenseForm.description,
        bill_number: "",
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Expense creation failed");
    }

    setMessage("Expense added successfully!");
    setExpenseForm({ ...emptyExpense });

    await loadData();
    setPage("expenses");
  } catch (error) {
    console.error(error);
    setMessage(error.message);
  }
}

async function deleteExpense(id) {
  if (!window.confirm("இந்த செலவை நீக்க வேண்டுமா?")) return;

  try {
    const response = await fetch(`${API}/expenses/${id}`, {
      method: "DELETE",
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.detail || "Expense delete failed");
    }

    setMessage("Expense deleted successfully!");
    await loadData();
  } catch (error) {
    setMessage(error.message);
  }
}

async function editExpense(expense) {
  const newTitle = window.prompt(
    "Expense Title:",
    expense.expense_title
  );

  if (newTitle === null || !newTitle.trim()) return;

  const newAmount = window.prompt(
    "Expense Amount:",
    expense.amount
  );

  if (newAmount === null || Number(newAmount) <= 0) return;

  try {
    const response = await fetch(`${API}/expenses/${expense.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        expense_title: newTitle.trim(),
        expense_category: expense.expense_category,
        amount: Number(newAmount),
        payment_mode: expense.payment_mode,
        expense_date: expense.expense_date,
        description: expense.description || "",
        bill_number: expense.bill_number || "",
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.detail || "Expense update failed");
    }

    setMessage("Expense updated successfully!");
    await loadData();
  } catch (error) {
    setMessage(error.message);
  }
}


  // =====================================
  // DONATION MANAGEMENT

  // =====================================
function downloadReceipt(id) {
  async function download() {
    try {
      setMessage("");

      const response = await fetch(
        `${API}/donations/${id}/receipt`
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Receipt download failed");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `KKT-Receipt-${id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);

      setMessage("Receipt downloaded successfully!");

    } catch (error) {
      setMessage(error.message);
    }
  }

  download();
}
async function submitDonation(e) {
  e.preventDefault();
  setMessage("");

  try {
    const response = await fetch(`${API}/donations/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        donor_name: form.donor_name,
        mobile_number: form.mobile_number,
        donation_category: form.donation_category,
        amount: Number(form.amount),
        payment_mode: form.payment_mode,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Donation failed");
    }

    setMessage("Donation added successfully!");
    setForm({ ...emptyDonation });

    await loadData();
    setPage("history");

  } catch (error) {
    setMessage(error.message);
  }
}
  // =====================================
  // FESTIVAL MANAGEMENT
  // =====================================

  function resetFestivalForm() {
    setFestivalForm({ ...emptyFestival });
    setEditingFestival(null);
  }

  async function submitFestival(e) {
    e.preventDefault();
    setMessage("");
    setFestivalSaving(true);

    try {
      const url = editingFestival
        ? `${API}/festivals/${editingFestival}`
        : `${API}/festivals/`;

      const response = await fetch(url, {
        method: editingFestival ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(festivalForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Festival operation failed");
      }

      setMessage(
        editingFestival
          ? "Festival updated successfully!"
          : "Festival added successfully!"
      );

      resetFestivalForm();
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setFestivalSaving(false);
    }
  }

  function editFestival(festival) {
    setEditingFestival(festival.id);

    setFestivalForm({
      festival_name: festival.festival_name || "",
      festival_name_tamil: festival.festival_name_tamil || "",
      festival_date: festival.festival_date || "",
      description: festival.description || "",
      location: festival.location || "",
      status: festival.status || "Upcoming",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteFestival(id) {
    const confirmed = window.confirm(
      "இந்த திருவிழாவை நிரந்தரமாக நீக்க வேண்டுமா?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/festivals/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Delete failed");
      }

      setMessage("Festival deleted successfully!");

      if (editingFestival === id) {
        resetFestivalForm();
      }

      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  }






  // =====================================
  // VOLUNTEER MANAGEMENT
  // =====================================

  function resetVolunteerForm() {
    setVolunteerForm({ ...emptyVolunteer });
    setEditingVolunteer(null);
  }

  async function submitVolunteer(e) {
    e.preventDefault();
    setMessage("");
    setVolunteerSaving(true);

    try {
      const url = editingVolunteer
        ? `${API}/volunteers/${editingVolunteer}`
        : `${API}/volunteers/`;

      const response = await fetch(url, {
        method: editingVolunteer ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(volunteerForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Volunteer operation failed");
      }

      setMessage(
        editingVolunteer
          ? "Volunteer updated successfully!"
          : "Volunteer registered successfully!"
      );

      resetVolunteerForm();
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setVolunteerSaving(false);
    }
  }

  function editVolunteer(volunteer) {
    setEditingVolunteer(volunteer.id);

    setVolunteerForm({
      volunteer_name: volunteer.volunteer_name || "",
      mobile_number: volunteer.mobile_number || "",
      address: volunteer.address || "",
      responsibility: volunteer.responsibility || "",
      joining_date: volunteer.joining_date || "",
      status: volunteer.status || "Active",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteVolunteer(id) {
    const confirmed = window.confirm(
      "இந்த Volunteer-ஐ நிரந்தரமாக நீக்க வேண்டுமா?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API}/volunteers/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Delete failed");
      }

      setMessage("Volunteer deleted successfully!");

      if (editingVolunteer === id) {
        resetVolunteerForm();
      }

      await loadData();
    } catch (error) {
      setMessage(error.message);
    }
  }
  function logout() {
  localStorage.removeItem("temple_token");
  window.location.reload();
}

  // =====================================
  // HELPERS
  // =====================================

  const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  function festivalDate(date) {
    if (!date) return "-";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const upcomingFestivals = festivals.filter(
    (festival) => festival.status === "Upcoming"
  );

  const filteredFestivals = festivals.filter((festival) => {
    const search = festivalSearch.toLowerCase().trim();

    const matchesSearch =
      (festival.festival_name || "").toLowerCase().includes(search) ||
      (festival.festival_name_tamil || "").toLowerCase().includes(search) ||
      (festival.location || "").toLowerCase().includes(search);

    const matchesStatus =
      festivalStatusFilter === "All" ||
      festival.status === festivalStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const filteredVolunteers = volunteers.filter((volunteer) => {
    const search = volunteerSearch.toLowerCase().trim();

    const matchesSearch =
      (volunteer.volunteer_name || "").toLowerCase().includes(search) ||
      (volunteer.mobile_number || "").toLowerCase().includes(search) ||
      (volunteer.responsibility || "").toLowerCase().includes(search);

    const matchesStatus =
      volunteerStatusFilter === "All" ||
      volunteer.status === volunteerStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeVolunteers = volunteers.filter(
    (v) => v.status === "Active"
  ).length;

  const inactiveVolunteers = volunteers.filter(
    (v) => v.status === "Inactive"
  ).length;

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">🛕</div>
          <div>
            <h2>KOTTAIVASAL</h2>
            <span>TEMPLE MANAGEMENT</span>
          </div>
        </div>

        <div className="sidebar-label">MAIN MENU</div>

        <nav>
          {menu.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => {
                setPage(item.id);
                setMessage("");
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              {page === item.id && (
                <span className="active-dot">●</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <div className="temple-card">
            <span>🪔</span>
            <h4>அருள்மிகு கருப்பசாமி</h4>
            <p>Kottaivasal Temple</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>Temple Admin</small>
            </div>
          </div>
          <button
  className="logout-button"
  onClick={logout}
>
  ⇥ Logout
</button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">

          <div>
            <p className="breadcrumb">Temple / Management</p>
            <h1>
              {menu.find((item) => item.id === page)?.label || "Dashboard"}
            </h1>
          </div>

          <div className="topbar-right">

            <div className="status-badge">
              <span></span>
              System Online
            </div>

            <div className="date-box">
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </div>

          </div>
        </header>

        {message && (
          <div className="alert-message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

      {loading ? (
  <div className="loading">
    Loading temple dashboard...
  </div>
) : (
  <>
    {/* =====================================
        DASHBOARD
    ===================================== */}

    {page === "dashboard" && (

              <section>

                <div className="welcome-banner">
                  <div>
                    <span className="welcome-tag">
                      WELCOME TO TEMPLE ADMIN
                    </span>
                    <h2>கோட்டை வாசல் கருப்பசாமி திருக்கோவில்</h2>
                    <p>
                      Temple Management & Digital Administration System
                    </p>
                  </div>

                  <div className="welcome-symbol">🛕</div>
                </div>

                <div className="section-heading">
                  <div>
                    <h2>Overview</h2>
                    <p>Temple donation statistics and collections</p>
                  </div>

                  <button className="refresh-btn" onClick={loadData}>
                    ↻ Refresh
                  </button>
                </div>

                <div className="stats-grid">

                  <StatCard
                    icon="₹"
                    title="Total Collection"
                    value={money(summary.total_amount)}
                    subtitle="Overall collection"
                  />

                  <StatCard
                    icon="▤"
                    title="Total Donations"
                    value={summary.total_donations || 0}
                    subtitle="Donation records"
                  />

                  <StatCard
                    icon="◈"
                    title="Cash Collection"
                    value={money(summary.cash_amount)}
                    subtitle="Cash payments"
                  />

                  <StatCard
                    icon="▣"
                    title="UPI Collection"
                    value={money(summary.upi_amount)}
                    subtitle="Digital payments"
                  />

                </div>

                <div className="dashboard-grid">

                  <div className="content-card">

                    <div className="card-heading">
                      <div>
                        <h3>Recent Donations</h3>
                        <p>Latest donation transactions</p>
                      </div>

                      <button
                        className="text-button"
                        onClick={() => setPage("history")}
                      >
                        View All →
                      </button>
                    </div>

                    <DonationTable
                      donations={donations.slice(0, 5)}
                      money={money}
                      onReceipt={downloadReceipt}
                    />

                  </div>

                  <div className="content-card quick-card">

                    <h3>Quick Actions</h3>
                    <p>Frequently used operations</p>

                    <QuickAction
                      icon="＋"
                      title="New Donation"
                      description="Register a new donation"
                      onClick={() => setPage("donation")}
                    />

                    <QuickAction
                      icon="▤"
                      title="Donation History"
                      description="View all transactions"
                      onClick={() => setPage("history")}
                    />

                    <QuickAction
                      icon="🪔"
                      title="Festival Management"
                      description="Manage temple festivals"
                      onClick={() => setPage("festivals")}
                    />

                    <QuickAction
                      icon="👥"
                      title="Volunteer Management"
                      description="Manage temple volunteers"
                      onClick={() => setPage("volunteers")}
                    />

                    <QuickAction
                      icon="▥"
                      title="Financial Reports"
                      description="View collection reports"
                      onClick={() => setPage("reports")}
                    />

                  </div>

                </div>

                <div className="content-card report-card">

                  <div className="card-heading">
                    <div>
                      <h3>Upcoming Festivals</h3>
                      <p>Registered upcoming temple festivals</p>
                    </div>

                    <button
                      className="text-button"
                      onClick={() => setPage("festivals")}
                    >
                      View All →
                    </button>
                  </div>

                  {upcomingFestivals.length === 0 ? (
                    <div className="empty-state">
                      No upcoming festivals registered.
                    </div>
                  ) : (
                    upcomingFestivals.slice(0, 3).map((festival) => (
                      <div className="report-row" key={festival.id}>
                        <span>
                          🪔 {festival.festival_name}
                          {festival.festival_name_tamil
                            ? ` - ${festival.festival_name_tamil}`
                            : ""}
                        </span>

                        <strong>
                          {festivalDate(festival.festival_date)}
                        </strong>
                      </div>
                    ))
                  )}

                </div>

              </section>
)}

{/* =====================================
    NEW DONATION
===================================== */}

{page === "donation" &&  (
  <section className="content-card form-section">
    <h2>Register New Donation</h2>

    <form onSubmit={submitDonation}>
      <div className="form-group">
        <label>Donor Name</label>
        <input
          type="text"
          value={form.donor_name}
          onChange={(e) =>
            setForm({ ...form, donor_name: e.target.value })
          }
          required
          minLength={2}
          placeholder="Enter donor name"
        />
      </div>

      <div className="form-group">
        <label>Mobile Number</label>
        <input
          type="tel"
          value={form.mobile_number}
          onChange={(e) =>
            setForm({ ...form, mobile_number: e.target.value })
          }
          required
          minLength={10}
          maxLength={15}
          placeholder="Enter mobile number"
        />
      </div>

      <div className="form-group">
        <label>Donation Category</label>
        <select
          value={form.donation_category}
          onChange={(e) =>
            setForm({ ...form, donation_category: e.target.value })
          }
        >
          <option>General Donation</option>
          <option>Annadhanam</option>
          <option>Temple Development</option>
          <option>Pooja</option>
          <option>Festival</option>
        </select>
      </div>

      <div className="form-group">
        <label>Amount (₹)</label>
        <input
          type="number"
          min="1"
          step="0.01"
          value={form.amount}
          onChange={(e) =>
            setForm({ ...form, amount: e.target.value })
          }
          required
          placeholder="Enter amount"
        />
      </div>

      <div className="form-group">
        <label>Payment Mode</label>
        <select
          value={form.payment_mode}
          onChange={(e) =>
            setForm({ ...form, payment_mode: e.target.value })
          }
        >
          <option>Cash</option>
          <option>UPI</option>
        </select>
      </div>

      <button type="submit" className="primary-btn">
        Save Donation
      </button>
    </form>
  </section>
)}
            {/* =====================================
                NEW DONATION
            ===================================== */}
            {page === "history" && (
              <section className="content-card">

                <div className="card-heading">
                  <div>
                    <h2>Donation History</h2>
                    <p>All registered temple donations</p>
                  </div>

                  <button
                    className="primary-button"
                    onClick={() => setPage("donation")}
                  >
                    + New Donation
                  </button>
                </div>

                <DonationTable
                  donations={donations}
                  money={money}
                  onReceipt={downloadReceipt}
                />

              </section>
            )}

            {/* =====================================
                FESTIVAL MANAGEMENT
            ===================================== */}

            {page === "festivals" && (
              <section className="festival-page">

                <div className="welcome-banner">
                  <div>
                    <span className="welcome-tag">
                      TEMPLE CELEBRATIONS
                    </span>
                    <h2>திருவிழா மேலாண்மை</h2>
                    <p>Festival Planning & Administration</p>
                  </div>

                  <div className="welcome-symbol">🪔</div>
                </div>

                <div className="stats-grid">

                  <StatCard
                    icon="🪔"
                    title="Total Festivals"
                    value={festivals.length}
                    subtitle="Registered festivals"
                  />

                  <StatCard
                    icon="◷"
                    title="Upcoming"
                    value={upcomingFestivals.length}
                    subtitle="Upcoming celebrations"
                  />

                  <StatCard
                    icon="✓"
                    title="Completed"
                    value={festivals.filter(
                      (f) => f.status === "Completed"
                    ).length}
                    subtitle="Completed festivals"
                  />

                  <StatCard
                    icon="◉"
                    title="Ongoing"
                    value={festivals.filter(
                      (f) => f.status === "Ongoing"
                    ).length}
                    subtitle="Active celebrations"
                  />

                </div>

                {/* FESTIVAL FORM */}
                <div className="content-card form-section">

                  <div className="card-heading">
                    <div>
                      <h2>
                        {editingFestival
                          ? "Edit Festival"
                          : "Add New Festival"}
                      </h2>
                      <p>Enter complete festival information</p>
                    </div>

                    <span className="form-icon">🪔</span>
                  </div>

                  <form onSubmit={submitFestival}>

                    <div className="form-grid">

                      <label>
                        Festival Name *
                        <input
                          required
                          minLength="2"
                          maxLength="200"
                          placeholder="Enter festival name"
                          value={festivalForm.festival_name}
                          onChange={(e) =>
                            setFestivalForm({
                              ...festivalForm,
                              festival_name: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Festival Name (Tamil)
                        <input
                          placeholder="திருவிழா பெயர்"
                          value={festivalForm.festival_name_tamil}
                          onChange={(e) =>
                            setFestivalForm({
                              ...festivalForm,
                              festival_name_tamil: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Festival Date *
                        <input
                          required
                          type="date"
                          value={festivalForm.festival_date}
                          onChange={(e) =>
                            setFestivalForm({
                              ...festivalForm,
                              festival_date: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Festival Location
                        <input
                          placeholder="Enter location"
                          value={festivalForm.location}
                          onChange={(e) =>
                            setFestivalForm({
                              ...festivalForm,
                              location: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Festival Status
                        <select
                          value={festivalForm.status}
                          onChange={(e) =>
                            setFestivalForm({
                              ...festivalForm,
                              status: e.target.value,
                            })
                          }
                        >
                          <option value="Upcoming">Upcoming</option>
                          <option value="Ongoing">Ongoing</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </label>

                      <label>
                        Description
                        <input
                          placeholder="Enter festival description"
                          value={festivalForm.description}
                          onChange={(e) =>
                            setFestivalForm({
                              ...festivalForm,
                              description: e.target.value,
                            })
                          }
                        />
                      </label>

                    </div>

                    <div className="form-footer">
                      <p>* Required fields</p>

                      <div className="festival-form-actions">

                        {editingFestival && (
                          <button
                            type="button"
                            className="refresh-btn"
                            onClick={resetFestivalForm}
                          >
                            Cancel
                          </button>
                        )}

                        <button
                          type="submit"
                          className="primary-button"
                          disabled={festivalSaving}
                        >
                          {festivalSaving
                            ? "Saving..."
                            : editingFestival
                              ? "Update Festival"
                              : "+ Save Festival"}
                        </button>

                      </div>
                    </div>

                  </form>
                </div>

                {/* FESTIVAL SEARCH */}
                <div className="content-card festival-tools">

                  <div className="card-heading">
                    <div>
                      <h2>Find Festivals</h2>
                      <p>Search by festival name, Tamil name or location</p>
                    </div>

                    <span className="form-icon">🔍</span>
                  </div>

                  <div className="festival-filter-grid">

                    <label>
                      Search Festivals
                      <input
                        type="search"
                        placeholder="Search festival or location..."
                        value={festivalSearch}
                        onChange={(e) =>
                          setFestivalSearch(e.target.value)
                        }
                      />
                    </label>

                    <label>
                      Filter by Status
                      <select
                        value={festivalStatusFilter}
                        onChange={(e) =>
                          setFestivalStatusFilter(e.target.value)
                        }
                      >
                        <option value="All">All Festivals</option>
                        <option value="Upcoming">Upcoming</option>
                        <option value="Ongoing">Ongoing</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </label>

                    <button
                      className="refresh-btn festival-clear"
                      onClick={() => {
                        setFestivalSearch("");
                        setFestivalStatusFilter("All");
                      }}
                    >
                      ✕ Clear Filters
                    </button>

                  </div>
                </div>

                {/* FESTIVAL TABLE */}
                <div className="content-card">

                  <div className="card-heading">
                    <div>
                      <h2>Temple Festivals</h2>
                      <p>
                        Showing {filteredFestivals.length} of {festivals.length} festivals
                      </p>
                    </div>

                    <button className="refresh-btn" onClick={loadData}>
                      ↻ Refresh
                    </button>
                  </div>

                  {filteredFestivals.length === 0 ? (

                    <div className="empty-state">
                      <div style={{ fontSize: "35px" }}>🪔</div>
                      <h3>No Festivals Found</h3>
                      <p>
                        {festivals.length === 0
                          ? "Add your first temple festival using the form above."
                          : "Try another search term or clear the filters."}
                      </p>
                    </div>

                  ) : (

                    <div className="table-wrapper">

                      <table>
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Festival Name</th>
                            <th>Tamil Name</th>
                            <th>Date</th>
                            <th>Location</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredFestivals.map((festival) => (
                            <tr key={festival.id}>

                              <td>#{festival.id}</td>

                              <td>
                                <strong>{festival.festival_name}</strong>
                              </td>

                              <td>{festival.festival_name_tamil || "-"}</td>

                              <td>{festivalDate(festival.festival_date)}</td>

                              <td>{festival.location || "-"}</td>

                              <td>
                                <span
                                  className={`festival-status ${(festival.status || "").toLowerCase()}`}
                                >
                                  {festival.status}
                                </span>
                              </td>

                              <td>
                                <div className="festival-actions">

                                  <button
                                    className="festival-edit"
                                    onClick={() => editFestival(festival)}
                                  >
                                    Edit
                                  </button>

                                  <button
                                    className="festival-delete"
                                    onClick={() => deleteFestival(festival.id)}
                                  >
                                    Delete
                                  </button>

                                </div>
                              </td>

                            </tr>
                          ))}
                        </tbody>
                      </table>

                    </div>

                  )}

                </div>

              </section>
            )}

            {/* =====================================
                VOLUNTEER MANAGEMENT
            ===================================== */}

            {page === "volunteers" && (
              <section className="volunteer-page">

                <div className="welcome-banner">
                  <div>
                    <span className="welcome-tag">
                      TEMPLE SERVICE TEAM
                    </span>
                    <h2>தன்னார்வலர் மேலாண்மை</h2>
                    <p>Volunteer Registration & Administration</p>
                  </div>

                  <div className="welcome-symbol">👥</div>
                </div>

                {/* VOLUNTEER STATISTICS */}
                <div className="stats-grid">

                  <StatCard
                    icon="👥"
                    title="Total Volunteers"
                    value={volunteers.length}
                    subtitle="Registered volunteers"
                  />

                  <StatCard
                    icon="✓"
                    title="Active Volunteers"
                    value={activeVolunteers}
                    subtitle="Currently serving"
                  />

                  <StatCard
                    icon="◉"
                    title="Inactive Volunteers"
                    value={inactiveVolunteers}
                    subtitle="Currently inactive"
                  />

                  <StatCard
                    icon="♙"
                    title="Responsibilities"
                    value={
                      new Set(
                        volunteers.map((v) => v.responsibility)
                      ).size
                    }
                    subtitle="Different duties"
                  />

                </div>

                {/* VOLUNTEER FORM */}
                <div className="content-card form-section">

                  <div className="card-heading">
                    <div>
                      <h2>
                        {editingVolunteer
                          ? "Edit Volunteer"
                          : "Register New Volunteer"}
                      </h2>
                      <p>Enter volunteer personal and service details</p>
                    </div>

                    <span className="form-icon">👥</span>
                  </div>

                  <form onSubmit={submitVolunteer}>

                    <div className="form-grid">

                      <label>
                        Volunteer Full Name *
                        <input
                          required
                          minLength="2"
                          maxLength="150"
                          placeholder="Enter volunteer name"
                          value={volunteerForm.volunteer_name}
                          onChange={(e) =>
                            setVolunteerForm({
                              ...volunteerForm,
                              volunteer_name: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Mobile Number *
                        <input
                          required
                          minLength="10"
                          maxLength="15"
                          placeholder="Enter mobile number"
                          value={volunteerForm.mobile_number}
                          onChange={(e) =>
                            setVolunteerForm({
                              ...volunteerForm,
                              mobile_number: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Responsibility *
                        <select
                          required
                          value={volunteerForm.responsibility}
                          onChange={(e) =>
                            setVolunteerForm({
                              ...volunteerForm,
                              responsibility: e.target.value,
                            })
                          }
                        >
                          <option value="">Select Responsibility</option>
                          <option value="Temple Maintenance">Temple Maintenance</option>
                          <option value="Annadhanam">Annadhanam</option>
                          <option value="Pooja Assistance">Pooja Assistance</option>
                          <option value="Festival Management">Festival Management</option>
                          <option value="Crowd Management">Crowd Management</option>
                          <option value="Cleaning">Cleaning</option>
                          <option value="Security">Security</option>
                          <option value="Other">Other</option>
                        </select>
                      </label>

                      <label>
                        Joining Date *
                        <input
                          required
                          type="date"
                          value={volunteerForm.joining_date}
                          onChange={(e) =>
                            setVolunteerForm({
                              ...volunteerForm,
                              joining_date: e.target.value,
                            })
                          }
                        />
                      </label>

                      <label>
                        Volunteer Status
                        <select
                          value={volunteerForm.status}
                          onChange={(e) =>
                            setVolunteerForm({
                              ...volunteerForm,
                              status: e.target.value,
                            })
                          }
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </label>

                      <label>
                        Address
                        <input
                          placeholder="Enter volunteer address"
                          value={volunteerForm.address}
                          onChange={(e) =>
                            setVolunteerForm({
                              ...volunteerForm,
                              address: e.target.value,
                            })
                          }
                        />
                      </label>

                    </div>

                    <div className="form-footer">
                      <p>* Required fields</p>

                      <div className="festival-form-actions">

                        {editingVolunteer && (
                          <button
                            type="button"
                            className="refresh-btn"
                            onClick={resetVolunteerForm}
                          >
                            Cancel
                          </button>
                        )}

                        <button
                          type="submit"
                          className="primary-button"
                          disabled={volunteerSaving}
                        >
                          {volunteerSaving
                            ? "Saving..."
                            : editingVolunteer
                              ? "Update Volunteer"
                              : "+ Register Volunteer"}
                        </button>

                      </div>
                    </div>

                  </form>
                </div>

                {/* VOLUNTEER SEARCH */}
                <div className="content-card festival-tools">

                  <div className="card-heading">
                    <div>
                      <h2>Find Volunteers</h2>
                      <p>Search by name, mobile number or responsibility</p>
                    </div>

                    <span className="form-icon">🔍</span>
                  </div>

                  <div className="festival-filter-grid">

                    <label>
                      Search Volunteers
                      <input
                        type="search"
                        placeholder="Search volunteer..."
                        value={volunteerSearch}
                        onChange={(e) =>
                          setVolunteerSearch(e.target.value)
                        }
                      />
                    </label>

                    <label>
                      Filter by Status
                      <select
                        value={volunteerStatusFilter}
                        onChange={(e) =>
                          setVolunteerStatusFilter(e.target.value)
                        }
                      >
                        <option value="All">All Volunteers</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </label>

                    <button
                      className="refresh-btn festival-clear"
                      onClick={() => {
                        setVolunteerSearch("");
                        setVolunteerStatusFilter("All");
                      }}
                    >
                      ✕ Clear Filters
                    </button>

                  </div>
                </div>

                {/* VOLUNTEER TABLE */}
                <div className="content-card">

                  <div className="card-heading">
                    <div>
                      <h2>Temple Volunteers</h2>
                      <p>
                        Showing {filteredVolunteers.length} of {volunteers.length} volunteers
                      </p>
                    </div>

                    <button className="refresh-btn" onClick={loadData}>
                      ↻ Refresh
                    </button>
                  </div>

                  {filteredVolunteers.length === 0 ? (

                    <div className="empty-state">
                      <div style={{ fontSize: "35px" }}>👥</div>
                      <h3>No Volunteers Found</h3>
                      <p>
                        {volunteers.length === 0
                          ? "Register your first temple volunteer above."
                          : "Try another search or clear the filters."}
                      </p>
                    </div>

                  ) : (

                    <div className="table-wrapper">

                      <table>
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Volunteer Name</th>
                            <th>Mobile</th>
                            <th>Responsibility</th>
                            <th>Joining Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredVolunteers.map((volunteer) => (
                            <tr key={volunteer.id}>

                              <td>#{volunteer.id}</td>

                              <td>
                                <strong>{volunteer.volunteer_name}</strong>
                              </td>

                              <td>{volunteer.mobile_number}</td>

                              <td>{volunteer.responsibility}</td>

                              <td>{festivalDate(volunteer.joining_date)}</td>

                              <td>
                                <span
                                  className={`festival-status ${(volunteer.status || "").toLowerCase()}`}
                                >
                                  {volunteer.status}
                                </span>
                              </td>

                              <td>
                                <div className="festival-actions">

                                  <button
                                    className="festival-edit"
                                    onClick={() => editVolunteer(volunteer)}
                                  >
                                    Edit
                                  </button>

                                  <button
                                    className="festival-delete"
                                    onClick={() => deleteVolunteer(volunteer.id)}
                                  >
                                    Delete
                                  </button>

                                </div>
                              </td>

                            </tr>
                          ))}
                        </tbody>
                      </table>

                    </div>

                  )}

                </div>

              </section>
            )}

            {/*  =====================================
                            FINANCIAL REPORTS
               ===================================== */}
{page === "reports" && (
  <section className="reports-page">

    {(() => {
      const totalIncome = Number(summary.total_amount || 0);

      const totalExpenses = expenses.reduce(
        (total, expense) =>
          total + Number(expense.amount || 0),
        0
      );

      const balance = totalIncome - totalExpenses;

      return (
        <>
          <div className="section-heading">
            <div>
              <h2>Financial Reports</h2>
              <p>Temple income and expense analysis</p>
            </div>

            <button className="refresh-btn" onClick={loadData}>
              ↻ Refresh Reports
            </button>
          </div>

          <div className="stats-grid">
            <StatCard
              icon="₹"
              title="Total Income"
              value={money(totalIncome)}
              subtitle="Total donations"
            />

            <StatCard
              icon="▤"
              title="Total Expenses"
              value={money(totalExpenses)}
              subtitle="Temple expenses"
            />

            <StatCard
              icon="◈"
              title="Remaining Balance"
              value={money(balance)}
              subtitle="Income - Expenses"
            />

            <StatCard
              icon="▣"
              title="Total Donations"
              value={summary.total_donations || 0}
              subtitle="Total records"
            />
          </div>

          <div className="content-card report-card">
            <h3>Payment Method Summary</h3>
            <p className="muted">
              Cash and digital payment collection
            </p>

            <div className="report-row">
              <span>Cash Collection</span>
              <strong>{money(summary.cash_amount)}</strong>
            </div>

            <div className="report-row">
              <span>UPI Collection</span>
              <strong>{money(summary.upi_amount)}</strong>
            </div>

            <div className="report-row">
              <span>Total Income</span>
              <strong>{money(totalIncome)}</strong>
            </div>

            <div className="report-row">
              <span>Total Expenses</span>
              <strong>{money(totalExpenses)}</strong>
            </div>

            <div className="report-row">
              <span>Remaining Balance</span>
              <strong>{money(balance)}</strong>
            </div>
          </div>

          <div className="content-card report-card">
            <h3>Category-wise Collection</h3>
            <p className="muted">
              Donation amount grouped by category
            </p>

            {Object.entries(
              donations.reduce((result, item) => {
                const category =
                  item.donation_category || "Other";

                result[category] =
                  (result[category] || 0) +
                  Number(item.amount || 0);

                return result;
              }, {})
            ).map(([category, amount]) => {
              const percentage =
                totalIncome > 0
                  ? Math.min((amount / totalIncome) * 100, 100)
                  : 0;

              return (
                <div className="category-report" key={category}>
                  <div className="category-report-heading">
                    <strong>{category}</strong>
                    <strong>{money(amount)}</strong>
                  </div>

                  <div className="report-progress">
                    <div style={{ width: `${percentage}%` }} />
                  </div>

                  <small>
                    {percentage.toFixed(1)}% of total income
                  </small>
                </div>
              );
            })}

            {donations.length === 0 && (
              <div className="empty-state">
                No donation records available.
              </div>
            )}
          </div>

          <div className="content-card report-card">
            <h3>Recent Expenses</h3>
            <p className="muted">
              Latest 10 temple expenses
            </p>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>S.No</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {expenses.length === 0 ? (
                    <tr>
                      <td colSpan="6">No expenses available.</td>
                    </tr>
                  ) : (
                    expenses.slice(0, 10).map((expense, index) => (
                      <tr key={expense.id}>
                        <td>{index + 1}</td>
                        <td>{expense.expense_title}</td>
                        <td>{expense.expense_category}</td>
                        <td>{money(expense.amount)}</td>
                        <td>{expense.payment_mode}</td>
                        <td>{expense.expense_date}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="content-card report-card">
            <h3>Recent Donations</h3>
            <p className="muted">
              Latest 10 donation records
            </p>

            <DonationTable
              donations={donations.slice(0, 10)}
              money={money}
              onReceipt={downloadReceipt}
            />
          </div>
        </>
      );
    })()}

    </section>
)}
{/* =====================================
    AI ASSISTANT
===================================== */}

{page === "ai" && (
  <section className="ai-assistant-page">
    <AIChat />
  </section>
)}


    {/* EXPENSE MANAGEMENT */}
    {page === "expenses" && (
      <section className="content-card form-section">
        <h2>Temple Expenses</h2>

        <form onSubmit={submitExpense}>
          <div className="form-group">
            <label>Expense Title</label>
            <input
              value={expenseForm.title}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  title: e.target.value,
                })
              }
              required
              placeholder="Enter expense title"
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              value={expenseForm.category}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  category: e.target.value,
                })
              }
            >
              <option>Maintenance</option>
              <option>Annadhanam</option>
              <option>Pooja</option>
              <option>Festival</option>
              <option>Electricity</option>
              <option>Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Amount</label>
            <input
              type="number"
              min="1"
              value={expenseForm.amount}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  amount: e.target.value,
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Payment Mode</label>
            <select
              value={expenseForm.payment_mode}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  payment_mode: e.target.value,
                })
              }
            >
              <option>Cash</option>
              <option>UPI</option>
            </select>
          </div>

          <div className="form-group">
            <label>Expense Date</label>
            <input
              type="date"
              value={expenseForm.expense_date}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  expense_date: e.target.value,
                })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <input
              value={expenseForm.description}
              onChange={(e) =>
                setExpenseForm({
                  ...expenseForm,
                  description: e.target.value,
                })
              }
            />
          </div>

          <button type="submit" className="primary-btn">
            Save Expense
          </button>
        </form>

        <h3>Expense History</h3>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>{expense.expense_title}</td>
                  <td>{expense.expense_category}</td>
                  <td>{money(expense.amount)}</td>
                  <td>{expense.payment_mode}</td>
                  <td>{expense.expense_date}</td>
                  <td>
                    <button onClick={() => editExpense(expense)}>
                      Edit
                    </button>
                    <button onClick={() => deleteExpense(expense.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {expenses.length === 0 && (
                <tr>
                  <td colSpan="6">No expenses available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    )}


    </>
  )}

      </main>
    </div>
  );
}

export default App;
function StatCard({ icon, title, value, subtitle }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <p>{title}</p>
        <h2>{value}</h2>
        <small>{subtitle}</small>
      </div>
    </div>
  );
}

function QuickAction({ icon, title, description, onClick }) {
  return (
    <button className="quick-action" onClick={onClick}>
      <span>{icon}</span>
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </button>
  );
}

function DonationTable({ donations = [], money, onReceipt }) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>S.No</th>
            <th>Donor Name</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Payment</th>
            <th>Receipt</th>
          </tr>
        </thead>
        <tbody>
          {donations.length === 0 ? (
            <tr>
              <td colSpan="6">No donations available.</td>
            </tr>
          ) : (
            donations.map((donation, index) => (
              <tr key={donation.id}>
                <td>{index + 1}</td>
                <td>{donation.donor_name}</td>
                <td>{donation.donation_category}</td>
                <td>{money(donation.amount)}</td>
                <td>{donation.payment_mode}</td>
                <td>
                  <button onClick={() => onReceipt(donation.id)}>
                    Download
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}