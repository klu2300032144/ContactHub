import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api";
const initialForm = {
  name: "", email: "", countryCode: "+91", phone: "",
  address: "", category: "Other", favorite: false,
};

const countryCodes = [
  { label: "India (+91)", value: "+91" },
  { label: "USA (+1)", value: "+1" },
  { label: "UK (+44)", value: "+44" },
  { label: "Australia (+61)", value: "+61" },
  { label: "UAE (+971)", value: "+971" },
];

function App() {
  const [token, setToken] = useState(localStorage.getItem("contacthubToken") || "");
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState("welcome");
  const [authMode, setAuthMode] = useState("login");
  const [authData, setAuthData] = useState({
    fullName: "", email: "", dateOfBirth: "", phone: "", password: "",
  });
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [contacts, setContacts] = useState([]);
  const [activeView, setActiveView] = useState("contacts");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [duplicateContact, setDuplicateContact] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [profileData, setProfileData] = useState(null);
  const [profileMessage, setProfileMessage] = useState("");

  const authHeaders = {
    headers: { Authorization: `Bearer ${token}` },
  };

  const fetchContacts = async () => {
    const response = await axios.get(`${API}/contacts`, authHeaders);
    setContacts(response.data);
  };

  const fetchProfile = async () => {
    const response = await axios.get(`${API}/auth/profile`, authHeaders);
    setUser(response.data);
    setProfileData(response.data);
  };

  const logout = () => {
    localStorage.removeItem("contacthubToken");
    setToken("");
    setUser(null);
    setContacts([]);
    setProfileData(null);
    setScreen("welcome");
    setActiveView("contacts");
    setMessage("You have been logged out.");
  };

  useEffect(() => {
    if (!token) return;

    const loadAccount = async () => {
      try {
        await Promise.all([fetchProfile(), fetchContacts()]);
        setScreen("dashboard");
      } catch {
        logout();
      }
    };

    loadAccount();
  }, [token]);

  const handleAuthChange = (e) => {
    setAuthData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setAuthError("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError("");

    const passwordValid =
      authData.password.length >= 8 &&
      /[A-Z]/.test(authData.password) &&
      /[a-z]/.test(authData.password) &&
      /\d/.test(authData.password) &&
      /[^A-Za-z0-9]/.test(authData.password);

    if (!passwordValid) {
      setAuthError("Password must contain 8 characters, uppercase, lowercase, number and special character.");
      return;
    }

    try {
      const response = await axios.post(`${API}/auth/register`, authData);
      setAuthMessage(response.data.message);
      setAuthMode("login");
      setAuthData((prev) => ({ ...prev, password: "" }));
      setScreen("auth");
    } catch (error) {
      setAuthError(error.response?.data?.message || "Registration failed.");
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");

    try {
      const response = await axios.post(`${API}/auth/login`, {
        email: authData.email,
        password: authData.password,
      });

      localStorage.setItem("contacthubToken", response.data.token);
      setUser(response.data.user);
      setProfileData(response.data.user);
      setToken(response.data.token);
      setContacts([]);
      setScreen("dashboard");
      setAuthMessage("");
      setAuthData({
        fullName: "", email: "", dateOfBirth: "", phone: "", password: "",
      });
    } catch (error) {
      setAuthError(error.response?.data?.message || "Unable to sign in.");
    }
  };

  const openAddForm = () => {
    setEditingContact(null);
    setFormData(initialForm);
    setShowForm(true);
  };

  const openEditForm = (contact) => {
    const match = countryCodes.find((item) => contact.phone.startsWith(item.value));
    const code = match?.value || "+91";

    setEditingContact(contact);
    setFormData({
      name: contact.name || "",
      email: contact.email || "",
      countryCode: code,
      phone: match ? contact.phone.slice(code.length) : contact.phone,
      address: contact.address || "",
      category: contact.category || "Other",
      favorite: Boolean(contact.favorite),
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingContact(null);
    setFormData(initialForm);
  };

  const handleFormChange = (e) => {
    const { name, value, checked, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!/^\d{10}$/.test(formData.phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    const data = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: `${formData.countryCode}${formData.phone}`,
      address: formData.address.trim(),
      category: formData.category,
      favorite: formData.favorite,
    };

    try {
      if (editingContact) {
        await axios.put(`${API}/contacts/${editingContact._id}`, data, authHeaders);
        setMessage("Contact updated successfully!");
      } else {
        await axios.post(`${API}/contacts`, data, authHeaders);
        setMessage("Contact added successfully!");
      }

      resetForm();
      await fetchContacts();
    } catch (error) {
      if (!editingContact && error.response?.status === 409) {
        setDuplicateContact(data);
      } else {
        alert(error.response?.data?.message || "Unable to save contact.");
      }
    }
  };

  const handleReplace = async () => {
    try {
      await axios.post(
        `${API}/contacts`,
        { ...duplicateContact, replaceExisting: true },
        authHeaders
      );
      setDuplicateContact(null);
      resetForm();
      setMessage("Existing contact replaced successfully!");
      await fetchContacts();
    } catch (error) {
      alert(error.response?.data?.message || "Unable to replace contact.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this contact?")) return;

    try {
      await axios.delete(`${API}/contacts/${id}`, authHeaders);
      setMessage("Contact deleted successfully!");
      await fetchContacts();
    } catch {
      alert("Unable to delete contact.");
    }
  };

  const toggleFavorite = async (contact) => {
    try {
      await axios.put(
        `${API}/contacts/${contact._id}`,
        { favorite: !contact.favorite },
        authHeaders
      );
      setMessage(contact.favorite ? "Removed from favorites." : "Added to favorites!");
      await fetchContacts();
    } catch {
      alert("Unable to update favorite.");
    }
  };

  const filteredContacts = useMemo(() => contacts.filter((contact) => {
    const text = search.toLowerCase();
    const matchesSearch = [
      contact.name, contact.email, contact.phone, contact.address,
    ].join(" ").toLowerCase().includes(text);

    const matchesCategory =
      categoryFilter === "All" || contact.category === categoryFilter;

    const matchesView =
      activeView !== "favorites" || contact.favorite;

    return matchesSearch && matchesCategory && matchesView;
  }), [contacts, search, categoryFilter, activeView]);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`${API}/auth/profile`, profileData, authHeaders);
      setUser(response.data.user);
      setProfileData(response.data.user);
      setProfileMessage("Profile updated successfully!");
    } catch (error) {
      setProfileMessage(error.response?.data?.message || "Unable to update profile.");
    }
  };

  const handlePicture = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setProfileMessage("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setProfileMessage("Image must be smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () =>
      setProfileData((prev) => ({ ...prev, profilePicture: reader.result }));
    reader.readAsDataURL(file);
  };

  if (screen === "welcome") {
    return (
      <div className="auth-page">
        <div className="welcome-card">
          <div className="brand-mark">CH</div>
          <h1>Welcome to ContactHub</h1>
          <p className="auth-subtitle">Your contacts, beautifully organized.</p>
          <div className="welcome-art">✦</div>
          <button className="primary-btn full-btn" onClick={() => {
            setAuthMode("register"); setAuthError(""); setScreen("auth");
          }}>
            Create Account
          </button>
          <button className="secondary-btn full-btn" onClick={() => {
            setAuthMode("login"); setAuthError(""); setScreen("auth");
          }}>
            Sign In
          </button>
          {message && <p className="success-text">{message}</p>}
        </div>
      </div>
    );
  }

  if (screen === "auth") {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <button className="back-link" onClick={() => {
            setScreen("welcome"); setAuthError(""); setAuthMessage("");
          }}>← Back</button>

          <div className="brand-mark">CH</div>
          <h1>{authMode === "register" ? "Create your account" : "Welcome back"}</h1>
          <p className="auth-subtitle">
            {authMode === "register" ? "Start organizing your contacts today." : "Sign in to continue to ContactHub."}
          </p>

          {authMessage && <p className="success-text">{authMessage}</p>}
          {authError && <p className="error-text">{authError}</p>}

          <form onSubmit={authMode === "register" ? handleRegister : handleLogin}>
            {authMode === "register" && (
              <>
                <label>Full name</label>
                <input name="fullName" value={authData.fullName} onChange={handleAuthChange} placeholder="Your full name" required />
                <label>Date of birth</label>
                <input type="date" name="dateOfBirth" value={authData.dateOfBirth} onChange={handleAuthChange} required />
                <label>Phone number</label>
                <input type="tel" name="phone" value={authData.phone} onChange={handleAuthChange} placeholder="Phone number" required />
              </>
            )}

            <label>Email address</label>
            <input type="email" name="email" value={authData.email} onChange={handleAuthChange} placeholder="you@example.com" required />

            <label>Password</label>
            <input type="password" name="password" value={authData.password} onChange={handleAuthChange} placeholder="Enter your password" required />

            {authMode === "register" && (
              <p className="password-hint">
                Minimum 8 characters, including uppercase, lowercase, number and special character.
              </p>
            )}

            <button className="primary-btn full-btn" type="submit">
              {authMode === "register" ? "Create Account" : "Sign In"}
            </button>
          </form>

          <p className="switch-auth">
            {authMode === "register" ? "Already have an account?" : "New to ContactHub?"}
            <button onClick={() => {
              setAuthMode(authMode === "register" ? "login" : "register");
              setAuthError(""); setAuthMessage("");
            }}>
              {authMode === "register" ? " Sign In" : " Create Account"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h2 className="logo">ContactHub<span>.</span></h2>

        <div className="profile">
          {user?.profilePicture
            ? <img className="profile-avatar" src={user.profilePicture} alt="Profile" />
            : <div className="profile-avatar">{user?.fullName?.[0]?.toUpperCase() || "U"}</div>}
          <div>
            <h4>{user?.fullName}</h4>
            <p>Personal Account</p>
          </div>
        </div>

        <p className="menu-title">WORKSPACE</p>
        <nav>
          {[
            ["dashboard", "▦", "Dashboard"],
            ["contacts", "♙", "Contacts"],
            ["favorites", "★", "Favorites"],
            ["settings", "⚙", "Profile Settings"],
          ].map(([view, icon, label]) => (
            <button
              key={view}
              className={`menu-item ${activeView === view ? "active" : ""}`}
              onClick={() => { setActiveView(view); setSearch(""); setMessage(""); }}
            >
              <span>{icon}</span>{label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="menu-item logout-btn" onClick={logout}>
            <span>↪</span> Log Out
          </button>
        </div>
      </aside>

      <main className="main-content">
        {activeView === "settings" ? (
          <section className="settings-page">
            <div className="top-header">
              <div>
                <h1>Profile Settings</h1>
                <p>Manage your personal information.</p>
              </div>
            </div>

            <form className="settings-card" onSubmit={saveProfile}>
              <h2>Your profile</h2>
              <div className="picture-upload">
                {profileData?.profilePicture
                  ? <img src={profileData.profilePicture} alt="Profile" />
                  : <div className="large-avatar">{user?.fullName?.[0]?.toUpperCase()}</div>}
                <div>
                  <label className="upload-btn">
                    Change picture
                    <input type="file" accept="image/*" onChange={handlePicture} hidden />
                  </label>
                  <p>Image up to 2 MB</p>
                </div>
              </div>

              <label>Full name</label>
              <input value={profileData?.fullName || ""} onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })} required />

              <label>Email address</label>
              <input type="email" value={profileData?.email || ""} onChange={(e) => setProfileData({ ...profileData, email: e.target.value })} required />

              <label>Date of birth</label>
              <input type="date" value={profileData?.dateOfBirth || ""} onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })} />

              <label>Phone number</label>
              <input value={profileData?.phone || ""} onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })} />

              {profileMessage && <p className="success-text">{profileMessage}</p>}
              <button className="primary-btn" type="submit">Save Changes</button>
            </form>
          </section>
        ) : (
          <>
            <header className="top-header">
              <div>
                <h1>
                  {activeView === "dashboard" ? "Dashboard" : activeView === "favorites" ? "Favorites" : "My Contacts"}
                </h1>
                <p>Manage all your contacts in one place.</p>
              </div>
              <button className="primary-btn" onClick={openAddForm}>＋ Add Contact</button>
            </header>

            {message && <p className="success-message">{message}</p>}

            <section className="stats-container">
              <div className="stat-card"><p>Total Contacts</p><h2>{contacts.length}</h2></div>
              <div className="stat-card"><p>Favorites</p><h2>{contacts.filter((c) => c.favorite).length}</h2></div>
              <div className="stat-card"><p>Categories</p><h2>{new Set(contacts.map((c) => c.category)).size}</h2></div>
            </section>

            <section className="contacts-section">
              <div className="contacts-heading">
                <h2>{activeView === "favorites" ? "Favorite Contacts" : activeView === "dashboard" ? "Recent Contacts" : "All Contacts"}</h2>
                <span>{filteredContacts.length} contacts</span>
              </div>

              <div className="toolbar">
                <input placeholder="Search contacts..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                  <option>All</option><option>Family</option><option>Friends</option><option>Work</option><option>Other</option>
                </select>
              </div>

              <div className="table-container">
                <table>
                  <thead>
                    <tr><th>Name</th><th>Email</th><th>Phone</th><th>Address</th><th>Category</th><th>Favorite</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {filteredContacts.length ? filteredContacts.map((contact) => (
                      <tr key={contact._id}>
                        <td className="contact-name">{contact.name}</td>
                        <td>{contact.email || "—"}</td>
                        <td>{contact.phone}</td>
                        <td>{contact.address || "—"}</td>
                        <td><span className="category-pill">{contact.category}</span></td>
                        <td>
                          <button className={`favorite-button ${contact.favorite ? "selected" : ""}`} onClick={() => toggleFavorite(contact)}>
                            {contact.favorite ? "★" : "☆"}
                          </button>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button className="edit-button" onClick={() => openEditForm(contact)}>Edit</button>
                            <button className="delete-button" onClick={() => handleDelete(contact._id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan="7" className="empty-message">
                        {activeView === "favorites" ? "No favorite contacts yet." : "No contacts found. Add your first contact!"}
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="contact-form-card" onClick={(e) => e.stopPropagation()}>
            <div className="form-header">
              <div>
                <h2>{editingContact ? "Edit Contact" : "Add New Contact"}</h2>
                <p>Enter the contact information below.</p>
              </div>
              <button className="close-button" onClick={resetForm}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Full Name *</label>
              <input name="name" value={formData.name} onChange={handleFormChange} required placeholder="Enter full name" />

              <label>Email Address</label>
              <input type="email" name="email" value={formData.email} onChange={handleFormChange} placeholder="example@gmail.com" />

              <label>Phone Number *</label>
              <div className="phone-input">
                <select name="countryCode" value={formData.countryCode} onChange={handleFormChange}>
                  {countryCodes.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
                <input type="tel" name="phone" value={formData.phone} onChange={handleFormChange} maxLength="10" pattern="[0-9]{10}" required placeholder="10-digit number" />
              </div>

              <label>Address</label>
              <input name="address" value={formData.address} onChange={handleFormChange} placeholder="Enter address" />

              <label>Category</label>
              <select name="category" value={formData.category} onChange={handleFormChange}>
                <option>Family</option><option>Friends</option><option>Work</option><option>Other</option>
              </select>

              <label className="checkbox-label">
                <input type="checkbox" name="favorite" checked={formData.favorite} onChange={handleFormChange} />
                Add to Favorites
              </label>

              <div className="form-buttons">
                <button type="button" className="secondary-btn" onClick={resetForm}>Cancel</button>
                <button type="submit" className="primary-btn">{editingContact ? "Update Contact" : "Save Contact"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {duplicateContact && (
        <div className="modal-overlay">
          <div className="contact-form-card duplicate-card">
            <h2>Contact Already Exists</h2>
            <p>This phone number is already saved. Do you want to replace that contact?</p>
            <div className="form-buttons">
              <button className="secondary-btn" onClick={() => setDuplicateContact(null)}>No</button>
              <button className="primary-btn" onClick={handleReplace}>Yes, Replace</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;