import React, { useEffect, useState } from 'react';

const API_URL = 'http://localhost:5000';

const emptyLogin = {
  email: '',
  password: ''
};

const emptyRegister = {
  name: '',
  email: '',
  password: '',
  role: 'renter'
};

const emptyProperty = {
  title: '',
  description: '',
  address: '',
  city: '',
  price: '',
  pricePeriod: 'month',
  propertyType: 'house',
  bedrooms: 1,
  bathrooms: 1,
  amenities: ''
};

const emptyBooking = {
  propertyId: '',
  startDate: '',
  endDate: '',
  message: ''
};

const emptyTicket = {
  subject: '',
  category: 'booking',
  message: ''
};

const propertyFormToBody = (form) => ({
  ...form,
  price: Number(form.price),
  bedrooms: Number(form.bedrooms),
  bathrooms: Number(form.bathrooms),
  amenities: form.amenities
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
});

const propertyToForm = (property) => ({
  title: property.title || '',
  description: property.description || '',
  address: property.address || '',
  city: property.city || '',
  price: property.price || '',
  pricePeriod: property.pricePeriod || 'month',
  propertyType: property.propertyType || 'house',
  bedrooms: property.bedrooms || 1,
  bathrooms: property.bathrooms || 1,
  amenities: (property.amenities || []).join(', ')
});

const formatDate = (value) => {
  if (!value) {
    return '-';
  }

  return new Date(value).toLocaleDateString('en-US');
};

const formatPrice = (value) => {
  if (value === undefined || value === null || value === '') {
    return '-';
  }

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value);
};

const formatRentPrice = (price, pricePeriod = 'month') => {
  const periodLabel = pricePeriod || 'month';

  return `${formatPrice(price)} per ${periodLabel}`;
};

const minPriceFilterOptions = Array.from({ length: 41 }, (_, index) => index * 500000);
const maxPriceFilterOptions = Array.from({ length: 40 }, (_, index) => (index + 1) * 500000);

function App() {
  const [activeTab, setActiveTab] = useState('properties');
  const [token, setToken] = useState(localStorage.getItem('househuntToken') || '');
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [loginForm, setLoginForm] = useState(emptyLogin);
  const [registerForm, setRegisterForm] = useState(emptyRegister);
  const [propertyForm, setPropertyForm] = useState(emptyProperty);
  const [bookingForm, setBookingForm] = useState(emptyBooking);
  const [ticketForm, setTicketForm] = useState(emptyTicket);
  const [filters, setFilters] = useState({ city: '', minPrice: '', maxPrice: '', pricePeriod: '', propertyType: '' });
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [ownerProperties, setOwnerProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [adminData, setAdminData] = useState(null);
  const [pendingOwners, setPendingOwners] = useState([]);
  const [adminTickets, setAdminTickets] = useState([]);
  const [uploadPropertyId, setUploadPropertyId] = useState('');
  const [paymentBookingId, setPaymentBookingId] = useState('');
  const [editingPropertyId, setEditingPropertyId] = useState('');
  const [editPropertyForm, setEditPropertyForm] = useState(emptyProperty);
  const [ticketReplies, setTicketReplies] = useState({});
  const [userTicketReplies, setUserTicketReplies] = useState({});

  const request = async (path, options = {}) => {
    const headers = options.headers ? { ...options.headers } : {};

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let body = options.body;

    if (body && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      body
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || 'Request failed');
    }

    return data;
  };

  const showMessage = (text) => {
    setMessage(text);
  };

  const openTab = (tab) => {
    setMessage('');
    setAuthError('');
    setActiveTab(tab);
  };

  const saveSession = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('househuntToken', newToken);
  };

  const clearSession = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('househuntToken');
    setActiveTab('properties');
    setAuthError('');
    showMessage('Logged out');
  };

  const loadProfile = async () => {
    if (!token) {
      return;
    }

    try {
      const data = await request('/api/protected/me');
      setUser(data.user);
    } catch (error) {
      clearSession();
    }
  };

  const login = async (event) => {
    event.preventDefault();
    setAuthError('');
    setMessage('');

    try {
      const data = await request('/api/auth/login', {
        method: 'POST',
        body: loginForm
      });

      saveSession(data.token, data.user);
      setActiveTab('properties');
      showMessage('Login successful');
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const register = async (event) => {
    event.preventDefault();
    setAuthError('');
    setMessage('');

    try {
      const data = await request('/api/auth/register', {
        method: 'POST',
        body: registerForm
      });

      saveSession(data.token, data.user);
      setActiveTab('properties');
      showMessage(data.message);
    } catch (error) {
      setAuthError(error.message);
    }
  };

  const loadProperties = async (silent = false) => {
    try {
      const query = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          query.set(key, value);
        }
      });

      const path = query.toString() ? `/api/properties?${query.toString()}` : '/api/properties';
      const data = await request(path);
      setProperties(data.properties);

      if (!silent) {
        showMessage(`Loaded ${data.count} properties`);
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const openPropertyDetail = async (propertyId) => {
    try {
      const data = await request(`/api/properties/${propertyId}`);
      setSelectedProperty(data.property);
      openTab('propertyDetail');
    } catch (error) {
      showMessage(error.message);
    }
  };

  const createProperty = async (event) => {
    event.preventDefault();

    try {
      const data = await request('/api/properties', {
        method: 'POST',
        body: propertyFormToBody(propertyForm)
      });

      setPropertyForm(emptyProperty);
      setUploadPropertyId(data.property._id);
      showMessage(`Property created with id ${data.property._id}`);
      loadOwnerProperties(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const loadOwnerProperties = async (silent = false) => {
    try {
      const data = await request('/api/properties/my');
      setOwnerProperties(data.properties);

      if (!silent) {
        showMessage(`Loaded ${data.count} owner properties`);
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const startEditProperty = (property) => {
    setEditingPropertyId(property._id);
    setEditPropertyForm(propertyToForm(property));
    setSelectedProperty(property);
    setUploadPropertyId(property._id);
    openTab('editProperty');
  };

  const cancelEditProperty = () => {
    setEditingPropertyId('');
    setEditPropertyForm(emptyProperty);
  };

  const updateProperty = async (event) => {
    event.preventDefault();

    try {
      const data = await request(`/api/properties/${editingPropertyId}`, {
        method: 'PUT',
        body: propertyFormToBody(editPropertyForm)
      });

      showMessage('Property updated');
      setSelectedProperty(data.property);
      setEditPropertyForm(propertyToForm(data.property));
      loadOwnerProperties(true);
      loadProperties(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const deleteProperty = async (propertyId) => {
    const confirmed = window.confirm('Delete this property?');

    if (!confirmed) {
      return;
    }

    try {
      await request(`/api/properties/${propertyId}`, {
        method: 'DELETE'
      });

      showMessage('Property deleted');
      setOwnerProperties((current) => current.filter((property) => property._id !== propertyId));
      loadProperties(true);

      if (activeTab === 'editProperty') {
        cancelEditProperty();
        openTab('owner');
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const uploadImages = async (event, type) => {
    event.preventDefault();

    try {
      const form = event.currentTarget;
      const files = type === 'images' ? form.images.files : form.tourImages.files;
      const formData = new FormData();

      Array.from(files).forEach((file) => {
        formData.append(type === 'images' ? 'images' : 'tourImages', file);
      });

      const path =
        type === 'images'
          ? `/api/properties/${uploadPropertyId}/images`
          : `/api/properties/${uploadPropertyId}/virtual-tour`;

      await request(path, {
        method: 'POST',
        body: formData
      });

      form.reset();
      showMessage(type === 'images' ? 'Property images uploaded' : 'Virtual tour images uploaded');
      loadOwnerProperties(true);

      if (activeTab === 'editProperty') {
        const data = await request(`/api/properties/${uploadPropertyId}`);
        setSelectedProperty(data.property);
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const selectPropertyForBooking = (propertyId) => {
    if (!user) {
      setActiveTab('login');
      showMessage('Please login as renter before booking');
      return;
    }

    if (user.role !== 'renter') {
      showMessage('Booking is only for renter accounts');
      return;
    }

    setBookingForm((current) => ({ ...current, propertyId }));
    openTab('bookings');
    showMessage('Property selected for booking');
  };

  const createBooking = async (event) => {
    event.preventDefault();

    try {
      const data = await request('/api/bookings', {
        method: 'POST',
        body: bookingForm
      });

      setPaymentBookingId(data.booking._id);
      showMessage(`Booking created with id ${data.booking._id}`);
      loadMyBookings(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const loadMyBookings = async (silent = false) => {
    try {
      const data = await request('/api/bookings/my');
      setBookings(data.bookings);

      if (!silent) {
        showMessage(`Loaded ${data.count} renter bookings`);
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const loadOwnerBookings = async (silent = false) => {
    try {
      const data = await request('/api/bookings/owner');
      setBookings(data.bookings);

      if (!silent) {
        showMessage(`Loaded ${data.count} owner bookings`);
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const updateBooking = async (id, action) => {
    try {
      await request(`/api/bookings/${id}/${action}`, {
        method: 'PATCH',
        body: {}
      });

      showMessage(`Booking ${action} success`);
      loadOwnerBookings(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const uploadPaymentProof = async (event) => {
    event.preventDefault();

    try {
      if (!paymentBookingId) {
        showMessage('Please choose an approved booking');
        return;
      }

      const file = event.currentTarget.paymentProof.files[0];

      if (!file) {
        showMessage('Please choose a payment proof file');
        return;
      }

      const formData = new FormData();
      formData.append('paymentProof', file);

      await request(`/api/bookings/${paymentBookingId}/payment-proof`, {
        method: 'POST',
        body: formData
      });

      event.currentTarget.reset();
      showMessage('Payment proof uploaded');
      loadMyBookings(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const createTicket = async (event) => {
    event.preventDefault();

    try {
      await request('/api/support-tickets', {
        method: 'POST',
        body: ticketForm
      });

      setTicketForm(emptyTicket);
      showMessage('Support ticket created');
      loadMyTickets(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const loadMyTickets = async (silent = false) => {
    try {
      const data = await request('/api/support-tickets/my');
      setTickets(data.tickets);

      if (!silent) {
        showMessage(`Loaded ${data.count} tickets`);
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const loadDashboard = async (silent = false) => {
    try {
      const data = await request('/api/admin/dashboard');
      setAdminData(data);

      if (!silent) {
        showMessage('Dashboard loaded');
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const loadPendingOwners = async (silent = false) => {
    try {
      const data = await request('/api/admin/owners/pending');
      setPendingOwners(data.owners);

      if (!silent) {
        showMessage(`Loaded ${data.count} pending owners`);
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const updateOwnerStatus = async (id, status) => {
    try {
      await request(`/api/admin/owners/${id}/${status}`, {
        method: 'PATCH',
        body: {}
      });

      showMessage('Owner request updated');
      loadPendingOwners(true);
      loadDashboard(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const loadAdminTickets = async (silent = false) => {
    try {
      const data = await request('/api/support-tickets/admin');
      const activeTickets = data.tickets.filter((ticket) => ticket.status !== 'resolved' && ticket.status !== 'closed');
      setAdminTickets(activeTickets);

      if (!silent) {
        showMessage(`Loaded ${activeTickets.length} admin tickets`);
      }
    } catch (error) {
      showMessage(error.message);
    }
  };

  const sendAdminTicketReply = async (id) => {
    try {
      const adminReply = ticketReplies[id];

      if (!adminReply) {
        showMessage('Please write a reply first');
        return;
      }

      await request(`/api/support-tickets/${id}/reply`, {
        method: 'PATCH',
        body: {
          adminReply,
          status: 'in_progress'
        }
      });

      showMessage('Reply sent');
      loadAdminTickets(true);
      loadDashboard(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const resolveTicket = async (id) => {
    try {
      const adminReply = ticketReplies[id] || 'Ticket has been checked by admin.';

      await request(`/api/support-tickets/${id}/reply`, {
        method: 'PATCH',
        body: {
          adminReply,
          status: 'resolved'
        }
      });

      showMessage('Ticket resolved');
      setAdminTickets((current) => current.filter((ticket) => ticket._id !== id));
      setTicketReplies((current) => ({ ...current, [id]: '' }));
      loadDashboard(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const sendUserTicketReply = async (id) => {
    try {
      const userReply = userTicketReplies[id];

      if (!userReply) {
        showMessage('Please write a reply first');
        return;
      }

      await request(`/api/support-tickets/${id}/user-reply`, {
        method: 'PATCH',
        body: { userReply }
      });

      showMessage('Reply sent');
      setUserTicketReplies((current) => ({ ...current, [id]: '' }));
      loadMyTickets(true);
    } catch (error) {
      showMessage(error.message);
    }
  };

  const firstImage = (property) => {
    if (!property.images || property.images.length === 0) {
      return '';
    }

    return `${API_URL}${property.images[0].url}`;
  };

  const imageUrl = (image) => {
    if (!image || !image.url) {
      return '';
    }

    return `${API_URL}${image.url}`;
  };

  const navTabs = [{ key: 'properties', label: 'Properties' }];

  if (user && (user.role === 'renter' || user.role === 'owner')) {
    navTabs.push({ key: 'bookings', label: 'Bookings' });
    navTabs.push({ key: 'support', label: 'Support' });
  }

  if (user && user.role === 'owner') {
    navTabs.push({ key: 'owner', label: 'Add Properties' });
  }

  if (user && user.role === 'admin') {
    navTabs.push({ key: 'admin', label: 'Admin' });
  }

  const pageTitles = {
    login: 'Login',
    register: 'Register',
    propertyDetail: 'Property Detail',
    editProperty: 'Edit Property'
  };
  const currentPage = navTabs.find((tab) => tab.key === activeTab);
  const currentTitle = pageTitles[activeTab] || (currentPage ? currentPage.label : 'HouseHunt');
  const userLabel = getUserLabel(user);
  const payableBookings =
    user && user.role === 'renter'
      ? bookings.filter((booking) => booking.status === 'approved' || booking.paymentStatus === 'rejected')
      : [];

  useEffect(() => {
    loadProfile();
  }, [token]);

  useEffect(() => {
    if (!user && !['properties', 'propertyDetail', 'login', 'register'].includes(activeTab)) {
      setActiveTab('properties');
    }

    if (user && (activeTab === 'owner' || activeTab === 'editProperty') && user.role !== 'owner') {
      setActiveTab('properties');
    }

    if (user && activeTab === 'editProperty' && user.ownerStatus !== 'approved') {
      setActiveTab('owner');
    }

    if (user && activeTab === 'admin' && user.role !== 'admin') {
      setActiveTab('properties');
    }

    if (user && (activeTab === 'bookings' || activeTab === 'support') && user.role === 'admin') {
      setActiveTab('properties');
    }
  }, [user, activeTab]);

  useEffect(() => {
    if (activeTab === 'properties') {
      loadProperties(true);
    }

    if (!user) {
      return;
    }

    if (activeTab === 'owner' && user.role === 'owner' && user.ownerStatus === 'approved') {
      loadOwnerProperties(true);
    }

    if (activeTab === 'bookings' && user.role === 'renter') {
      loadMyBookings(true);
    }

    if (activeTab === 'bookings' && user.role === 'owner') {
      loadOwnerBookings(true);
    }

    if (activeTab === 'support' && (user.role === 'renter' || user.role === 'owner')) {
      loadMyTickets(true);
    }

    if (activeTab === 'admin' && user.role === 'admin') {
      loadDashboard(true);
      loadPendingOwners(true);
      loadAdminTickets(true);
    }
  }, [activeTab, user]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <LogoMark />
          <div>
            <h1>HouseHunt</h1>
            <p>House rent web app prototype</p>
          </div>
        </div>

        <nav className="side-nav">
          {navTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={activeTab === tab.key || (activeTab === 'propertyDetail' && tab.key === 'properties') ? 'active' : ''}
              onClick={() => openTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

      </aside>

      <div className="page">
        <header className="page-header">
          <div>
            <h1>{currentTitle}</h1>
            <p>{user ? `Signed in as ${userLabel}` : 'Browse available rental properties'}</p>
          </div>

          <div className="header-session">
            {user ? (
              <>
                <span>{userLabel}</span>
                <button type="button" onClick={clearSession}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => openTab('login')}>
                  Login
                </button>
                <button type="button" onClick={() => openTab('register')}>
                  Register
                </button>
              </>
            )}
          </div>
        </header>

        <main>
          {message && <p className="notice">{message}</p>}

          {activeTab === 'login' && (
            <section className="auth-page">
              <form className="panel auth-card" onSubmit={login}>
                <h2>Login</h2>
                <Input label="Email" value={loginForm.email} onChange={(value) => setLoginForm({ ...loginForm, email: value })} />
                <Input label="Password" type="password" value={loginForm.password} onChange={(value) => setLoginForm({ ...loginForm, password: value })} />
                {authError && <p className="form-error">{authError}</p>}
                <button type="submit">Login</button>
                <p className="auth-link-text">
                  No account yet?
                  <button className="link-button" type="button" onClick={() => openTab('register')}>
                    Register
                  </button>
                </p>
              </form>
            </section>
          )}

          {activeTab === 'register' && (
            <section className="auth-page">
              <form className="panel auth-card" onSubmit={register}>
                <h2>Register</h2>
                <Input label="Name" value={registerForm.name} onChange={(value) => setRegisterForm({ ...registerForm, name: value })} />
                <Input label="Email" value={registerForm.email} onChange={(value) => setRegisterForm({ ...registerForm, email: value })} />
                <Input label="Password" type="password" value={registerForm.password} onChange={(value) => setRegisterForm({ ...registerForm, password: value })} />
                <label>Role</label>
                <select value={registerForm.role} onChange={(event) => setRegisterForm({ ...registerForm, role: event.target.value })}>
                  <option value="renter">Renter</option>
                  <option value="owner">Owner</option>
                </select>
                {authError && <p className="form-error">{authError}</p>}
                <button type="submit">Register</button>
                <p className="auth-link-text">
                  Already have an account?
                  <button className="link-button" type="button" onClick={() => openTab('login')}>
                    Login
                  </button>
                </p>
              </form>
            </section>
          )}

          {activeTab === 'properties' && (
            <section>
              <div className="toolbar">
                <input placeholder="City" value={filters.city} onChange={(event) => setFilters({ ...filters, city: event.target.value })} />
                <select value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })}>
                  <option value="">Min price</option>
                  {minPriceFilterOptions.map((price) => (
                    <option key={`min-${price}`} value={price}>{formatPrice(price)}</option>
                  ))}
                </select>
                <select value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })}>
                  <option value="">Max price</option>
                  {maxPriceFilterOptions.map((price) => (
                    <option key={`max-${price}`} value={price}>{formatPrice(price)}</option>
                  ))}
                </select>
                <select value={filters.pricePeriod} onChange={(event) => setFilters({ ...filters, pricePeriod: event.target.value })}>
                  <option value="">Any period</option>
                  <option value="week">Per week</option>
                  <option value="month">Per month</option>
                  <option value="year">Per year</option>
                </select>
                <select value={filters.propertyType} onChange={(event) => setFilters({ ...filters, propertyType: event.target.value })}>
                  <option value="">All types</option>
                  <option value="house">House</option>
                  <option value="apartment">Apartment</option>
                  <option value="room">Room</option>
                  <option value="studio">Studio</option>
                </select>
                <button type="button" onClick={() => loadProperties(false)}>Search</button>
              </div>

              <div className="grid cards">
                {properties.map((property) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    image={firstImage(property)}
                    onOpen={() => openPropertyDetail(property._id)}
                    onBook={user && user.role === 'renter' ? () => selectPropertyForBooking(property._id) : null}
                  />
                ))}
              </div>

              {properties.length === 0 && <EmptyText text="No available properties found." />}
            </section>
          )}

          {activeTab === 'propertyDetail' && selectedProperty && (
            <PropertyDetail
              property={selectedProperty}
              imageUrl={imageUrl}
              user={user}
              onBack={() => openTab('properties')}
              onBook={() => selectPropertyForBooking(selectedProperty._id)}
              onLogin={() => openTab('login')}
              onEdit={() => startEditProperty(selectedProperty)}
            />
          )}

          {activeTab === 'owner' && user && user.role === 'owner' && (
            <section>
              {user.ownerStatus !== 'approved' ? (
                <div className="warning-box">
                  Your owner account must be approved by admin before you can add properties.
                </div>
              ) : (
                <>
                  <div className="grid two">
                    <form className="panel" onSubmit={createProperty}>
                      <h2>Create Property</h2>
                      <Input label="Title" value={propertyForm.title} onChange={(value) => setPropertyForm({ ...propertyForm, title: value })} />
                      <TextArea label="Description" value={propertyForm.description} onChange={(value) => setPropertyForm({ ...propertyForm, description: value })} />
                      <Input label="Address" value={propertyForm.address} onChange={(value) => setPropertyForm({ ...propertyForm, address: value })} />
                      <Input label="City" value={propertyForm.city} onChange={(value) => setPropertyForm({ ...propertyForm, city: value })} />
                      <Input label="Price" type="number" step="100000" min="100000" value={propertyForm.price} onChange={(value) => setPropertyForm({ ...propertyForm, price: value })} />
                      <label>Price period</label>
                      <select value={propertyForm.pricePeriod} onChange={(event) => setPropertyForm({ ...propertyForm, pricePeriod: event.target.value })}>
                        <option value="week">Per week</option>
                        <option value="month">Per month</option>
                        <option value="year">Per year</option>
                      </select>
                      <label>Type</label>
                      <select value={propertyForm.propertyType} onChange={(event) => setPropertyForm({ ...propertyForm, propertyType: event.target.value })}>
                        <option value="house">House</option>
                        <option value="apartment">Apartment</option>
                        <option value="room">Room</option>
                        <option value="studio">Studio</option>
                      </select>
                      <Input label="Bedrooms" type="number" value={propertyForm.bedrooms} onChange={(value) => setPropertyForm({ ...propertyForm, bedrooms: value })} />
                      <Input label="Bathrooms" type="number" value={propertyForm.bathrooms} onChange={(value) => setPropertyForm({ ...propertyForm, bathrooms: value })} />
                      <Input label="Amenities" value={propertyForm.amenities} onChange={(value) => setPropertyForm({ ...propertyForm, amenities: value })} />
                      <button type="submit">Create Property</button>
                    </form>

                    <div className="panel">
                      <h2>Upload Property Media</h2>
                      <Input label="Property ID" value={uploadPropertyId} onChange={setUploadPropertyId} />
                      <form onSubmit={(event) => uploadImages(event, 'images')}>
                        <label>Property Images</label>
                        <input name="images" type="file" accept="image/*" multiple />
                        <button type="submit">Upload Images</button>
                      </form>
                      <form onSubmit={(event) => uploadImages(event, 'tour')}>
                        <label>Virtual Tour Images</label>
                        <input name="tourImages" type="file" accept="image/*" multiple />
                        <button type="submit">Upload Virtual Tour</button>
                      </form>
                    </div>
                  </div>

                  <section className="section-block">
                    <h2>My Properties</h2>
                    <div className="grid cards">
                      {ownerProperties.map((property) => (
                        <PropertyCard
                          key={property._id}
                          property={property}
                          image={firstImage(property)}
                          onOpen={() => openPropertyDetail(property._id)}
                          onBook={null}
                          onEdit={() => startEditProperty(property)}
                          onDelete={() => deleteProperty(property._id)}
                        />
                      ))}
                    </div>
                    {ownerProperties.length === 0 && <EmptyText text="No properties created yet." />}
                  </section>
                </>
              )}
            </section>
          )}

          {activeTab === 'editProperty' && user && user.role === 'owner' && selectedProperty && (
            <section className="edit-property-page">
              <div className="card-actions">
                <button type="button" onClick={() => openTab('owner')}>Back to Add Properties</button>
                <button type="button" onClick={() => deleteProperty(editingPropertyId)}>Delete Property</button>
              </div>

              <div className="grid two section-block">
                <form className="panel" onSubmit={updateProperty}>
                  <h2>Edit Property</h2>
                  <Input label="Title" value={editPropertyForm.title} onChange={(value) => setEditPropertyForm({ ...editPropertyForm, title: value })} />
                  <TextArea label="Description" value={editPropertyForm.description} onChange={(value) => setEditPropertyForm({ ...editPropertyForm, description: value })} />
                  <Input label="Address" value={editPropertyForm.address} onChange={(value) => setEditPropertyForm({ ...editPropertyForm, address: value })} />
                  <Input label="City" value={editPropertyForm.city} onChange={(value) => setEditPropertyForm({ ...editPropertyForm, city: value })} />
                  <Input label="Price" type="number" step="100000" min="100000" value={editPropertyForm.price} onChange={(value) => setEditPropertyForm({ ...editPropertyForm, price: value })} />
                  <label>Price period</label>
                  <select value={editPropertyForm.pricePeriod} onChange={(event) => setEditPropertyForm({ ...editPropertyForm, pricePeriod: event.target.value })}>
                    <option value="week">Per week</option>
                    <option value="month">Per month</option>
                    <option value="year">Per year</option>
                  </select>
                  <label>Type</label>
                  <select value={editPropertyForm.propertyType} onChange={(event) => setEditPropertyForm({ ...editPropertyForm, propertyType: event.target.value })}>
                    <option value="house">House</option>
                    <option value="apartment">Apartment</option>
                    <option value="room">Room</option>
                    <option value="studio">Studio</option>
                  </select>
                  <Input label="Bedrooms" type="number" value={editPropertyForm.bedrooms} onChange={(value) => setEditPropertyForm({ ...editPropertyForm, bedrooms: value })} />
                  <Input label="Bathrooms" type="number" value={editPropertyForm.bathrooms} onChange={(value) => setEditPropertyForm({ ...editPropertyForm, bathrooms: value })} />
                  <Input label="Amenities" value={editPropertyForm.amenities} onChange={(value) => setEditPropertyForm({ ...editPropertyForm, amenities: value })} />
                  <button type="submit">Save Changes</button>
                </form>

                <div className="panel">
                  <h2>Property Media</h2>
                  <div className="media-grid">
                    {(selectedProperty.images || []).length === 0 && <div className="empty-image">No images</div>}
                    {(selectedProperty.images || []).map((image) => (
                      <a key={image._id || image.fileName} href={imageUrl(image)} target="_blank" rel="noreferrer">
                        <img src={imageUrl(image)} alt={selectedProperty.title} />
                      </a>
                    ))}
                  </div>

                  <form onSubmit={(event) => uploadImages(event, 'images')}>
                    <label>Add Property Images</label>
                    <input name="images" type="file" accept="image/*" multiple />
                    <button type="submit">Add Images</button>
                  </form>

                  <h2>Virtual Tour</h2>
                  <div className="media-grid">
                    {(selectedProperty.virtualTourImages || []).length === 0 && <div className="empty-image">No tour images</div>}
                    {(selectedProperty.virtualTourImages || []).map((image) => (
                      <a key={image._id || image.fileName} href={imageUrl(image)} target="_blank" rel="noreferrer">
                        <img src={imageUrl(image)} alt="Virtual tour" />
                      </a>
                    ))}
                  </div>

                  <form onSubmit={(event) => uploadImages(event, 'tour')}>
                    <label>Add Virtual Tour Images</label>
                    <input name="tourImages" type="file" accept="image/*" multiple />
                    <button type="submit">Add Virtual Tour</button>
                  </form>
                </div>
              </div>
            </section>
          )}

          {activeTab === 'bookings' && user && (
            <section>
              {user.role === 'renter' && (
                <div className="grid two">
                  <form className="panel" onSubmit={createBooking}>
                    <h2>Create Booking</h2>
                    <Input label="Property ID" value={bookingForm.propertyId} onChange={(value) => setBookingForm({ ...bookingForm, propertyId: value })} />
                    <Input label="Start Date" type="date" value={bookingForm.startDate} onChange={(value) => setBookingForm({ ...bookingForm, startDate: value })} />
                    <Input label="End Date" type="date" value={bookingForm.endDate} onChange={(value) => setBookingForm({ ...bookingForm, endDate: value })} />
                    <TextArea label="Message" value={bookingForm.message} onChange={(value) => setBookingForm({ ...bookingForm, message: value })} />
                    <button type="submit">Request Booking</button>
                  </form>

                  {payableBookings.length > 0 ? (
                    <form className="panel" onSubmit={uploadPaymentProof}>
                      <h2>Payment Proof</h2>
                      <label>Approved Booking</label>
                      <select value={paymentBookingId} onChange={(event) => setPaymentBookingId(event.target.value)}>
                        <option value="">Choose booking</option>
                        {payableBookings.map((booking) => (
                          <option key={booking._id} value={booking._id}>
                            {booking.property ? booking.property.title : booking._id}
                          </option>
                        ))}
                      </select>
                      <label>Payment Proof File</label>
                      <input name="paymentProof" type="file" accept="image/*,.pdf" />
                      <button type="submit">Upload Payment Proof</button>
                    </form>
                  ) : (
                    <div className="panel">
                      <h2>Payment Proof</h2>
                      <p>Payment proof upload is available after the owner approves a booking.</p>
                    </div>
                  )}
                </div>
              )}

              <section className="section-block">
                <h2>{user.role === 'owner' ? 'Owner Bookings' : 'My Bookings'}</h2>
                <div className="list">
                  {bookings.map((booking) => (
                    <BookingItem key={booking._id} booking={booking} onAction={user.role === 'owner' ? updateBooking : null} />
                  ))}
                </div>
                {bookings.length === 0 && <EmptyText text="No bookings found." />}
              </section>
            </section>
          )}

          {activeTab === 'support' && user && (
            <section>
              <div className="info-box">
                Use support tickets to report account, property, booking, or payment issues.
              </div>

              <div className="grid two">
                <form className="panel" onSubmit={createTicket}>
                  <h2>Create Ticket</h2>
                  <Input label="Subject" value={ticketForm.subject} onChange={(value) => setTicketForm({ ...ticketForm, subject: value })} />
                  <label>Category</label>
                  <select value={ticketForm.category} onChange={(event) => setTicketForm({ ...ticketForm, category: event.target.value })}>
                    <option value="account">Account</option>
                    <option value="property">Property</option>
                    <option value="booking">Booking</option>
                    <option value="payment">Payment</option>
                    <option value="other">Other</option>
                  </select>
                  <TextArea label="Message" value={ticketForm.message} onChange={(value) => setTicketForm({ ...ticketForm, message: value })} />
                  <button type="submit">Create Ticket</button>
                </form>

                <div className="panel">
                  <h2>My Tickets</h2>
                  <TicketList
                    tickets={tickets}
                    userReplies={userTicketReplies}
                    onReplyChange={setUserTicketReplies}
                    onSendReply={sendUserTicketReply}
                  />
                  {tickets.length === 0 && <EmptyText text="No tickets found." />}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'admin' && user && user.role === 'admin' && (
            <section className="admin-dashboard">
              {adminData ? (
                <div className="grid cards">
                  <SummaryCard title="Users" value={adminData.users.total} detail={`Pending owners ${adminData.users.pendingOwners}`} />
                  <SummaryCard title="Properties" value={adminData.properties.total} detail={`Available ${adminData.properties.available}`} />
                  <SummaryCard title="Tickets" value={adminData.supportTickets.total} detail={`Open ${adminData.supportTickets.open}`} />
                </div>
              ) : (
                <EmptyText text="Dashboard data is loading." />
              )}

              <div className="grid two admin-windows">
                <div className="panel">
                  <h2>Pending Owners</h2>
                  <div className="list compact-list">
                    {pendingOwners.map((owner) => (
                      <div className="item" key={owner.id}>
                        <p>{owner.name}</p>
                        <p>{owner.email}</p>
                        <div>
                          <button type="button" onClick={() => updateOwnerStatus(owner.id, 'approve')}>Approve</button>
                          <button type="button" onClick={() => updateOwnerStatus(owner.id, 'reject')}>Reject</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {pendingOwners.length === 0 && <EmptyText text="No pending owner requests." />}
                </div>

                <div className="panel">
                  <h2>Admin Tickets</h2>
                  <div className="list compact-list">
                    {adminTickets.map((ticket) => (
                      <div className="item" key={ticket._id}>
                        <p>{ticket.subject}</p>
                        <p>Status {ticket.status}</p>
                        <p>{ticket.message}</p>
                        <label>Admin Reply</label>
                        <textarea
                          value={ticketReplies[ticket._id] || ''}
                          onChange={(event) => setTicketReplies({ ...ticketReplies, [ticket._id]: event.target.value })}
                          placeholder="Write a short reply before resolving"
                        />
                        <div className="card-actions">
                          <button type="button" onClick={() => sendAdminTicketReply(ticket._id)}>Send Reply</button>
                          <button type="button" onClick={() => resolveTicket(ticket._id)}>Resolve</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {adminTickets.length === 0 && <EmptyText text="No support tickets found." />}
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function getUserLabel(user) {
  if (!user) {
    return '';
  }

  const role = user.role.charAt(0).toUpperCase() + user.role.slice(1);

  if (user.role === 'owner' && user.ownerStatus !== 'approved') {
    return `${user.name} | ${role} ${user.ownerStatus}`;
  }

  return `${user.name} | ${role}`;
}

function LogoMark() {
  return (
    <div className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <path d="M10 34 L32 14 L54 34 L50 55 H14 Z" />
        <path d="M32 14 L54 34 L50 55 H42 L42 40 H32 Z" className="logo-dark" />
        <rect x="25" y="36" width="8" height="8" />
        <rect x="36" y="36" width="8" height="8" />
        <rect x="25" y="47" width="8" height="8" />
        <rect x="36" y="47" width="8" height="8" />
        <rect x="8" y="56" width="48" height="4" className="logo-dark" />
      </svg>
    </div>
  );
}

function Input({ label, value, onChange, type = 'text', step, min }) {
  return (
    <>
      <label>{label}</label>
      <input type={type} step={step} min={min} value={value} onChange={(event) => onChange(event.target.value)} />
    </>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <>
      <label>{label}</label>
      <textarea value={value} onChange={(event) => onChange(event.target.value)} />
    </>
  );
}

function EmptyText({ text }) {
  return <p className="empty-text">{text}</p>;
}

function PropertyCard({ property, image, onOpen, onBook, onEdit, onDelete }) {
  return (
    <article className="card property-card" onClick={onOpen}>
      {image ? <img src={image} alt={property.title} /> : <div className="empty-image">No image</div>}
      <h2>{property.title}</h2>
      <p>{property.city}</p>
      <p>{property.address}</p>
      <p>Price {formatRentPrice(property.price, property.pricePeriod)}</p>
      <p>Status {property.status}</p>
      <p className="small">ID {property._id}</p>
      <div className="card-actions">
        <button type="button" onClick={(event) => { event.stopPropagation(); onOpen(); }}>View Detail</button>
        {onBook && (
          <button type="button" onClick={(event) => { event.stopPropagation(); onBook(); }}>Book</button>
        )}
        {onEdit && (
          <button type="button" onClick={(event) => { event.stopPropagation(); onEdit(); }}>Edit</button>
        )}
        {onDelete && (
          <button type="button" onClick={(event) => { event.stopPropagation(); onDelete(); }}>Delete</button>
        )}
      </div>
    </article>
  );
}

function PropertyDetail({ property, imageUrl, user, onBack, onBook, onLogin, onEdit }) {
  const images = property.images || [];
  const tourImages = property.virtualTourImages || [];
  const ownerId = property.owner && (property.owner._id || property.owner);
  const canEdit = user && user.role === 'owner' && String(ownerId) === String(user.id);

  return (
    <section className="property-detail">
      <button type="button" onClick={onBack}>Back to Properties</button>

      <div className="panel detail-panel">
        <div>
          <h2>{property.title}</h2>
          <p>{property.description}</p>
          <p>{property.address}</p>
          <p>{property.city}</p>
          <p>Price {formatRentPrice(property.price, property.pricePeriod)}</p>
          <p>Type {property.propertyType}</p>
          <p>Status {property.status}</p>
          <p>Bedrooms {property.bedrooms}</p>
          <p>Bathrooms {property.bathrooms}</p>
          <p>Amenities {(property.amenities || []).join(', ') || '-'}</p>
          {property.owner && <p>Owner {property.owner.name}</p>}
          {!user && (
            <button type="button" onClick={onLogin}>Login to Book</button>
          )}
          {user && user.role === 'renter' && (
            <button type="button" onClick={onBook}>Book This Property</button>
          )}
          {canEdit && (
            <button type="button" onClick={onEdit}>Edit Property</button>
          )}
        </div>

        <div>
          <h2>Images</h2>
          <div className="media-grid">
            {images.length === 0 && <div className="empty-image">No images</div>}
            {images.map((image) => (
              <a key={image._id || image.fileName} href={imageUrl(image)} target="_blank" rel="noreferrer">
                <img src={imageUrl(image)} alt={property.title} />
              </a>
            ))}
          </div>

          <h2>Virtual Tour</h2>
          <div className="media-grid">
            {tourImages.length === 0 && <div className="empty-image">No tour images</div>}
            {tourImages.map((image) => (
              <a key={image._id || image.fileName} href={imageUrl(image)} target="_blank" rel="noreferrer">
                <img src={imageUrl(image)} alt="Virtual tour" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function BookingItem({ booking, onAction }) {
  return (
    <div className="item">
      <h2>{booking.property ? booking.property.title : 'Booking'}</h2>
      <p>Start Date {formatDate(booking.startDate)}</p>
      <p>End Date {formatDate(booking.endDate)}</p>
      <p>Status {booking.status}</p>
      <p>Payment {booking.paymentStatus}</p>
      {booking.paymentStatus === 'rejected' && <p className="warning-text">Payment proof rejected.</p>}
      {booking.renter && <p>Renter {booking.renter.name}</p>}
      {booking.owner && <p>Owner {booking.owner.name}</p>}
      {booking.message && <p>Message {booking.message}</p>}
      <p className="small">ID {booking._id}</p>
      {onAction && booking.status === 'pending' && (
        <div>
          <button type="button" onClick={() => onAction(booking._id, 'approve')}>Approve</button>
          <button type="button" onClick={() => onAction(booking._id, 'reject')}>Reject</button>
        </div>
      )}
      {onAction && booking.status === 'payment_submitted' && (
        <div>
          <button type="button" onClick={() => onAction(booking._id, 'confirm-payment')}>Confirm Payment</button>
          <button type="button" onClick={() => onAction(booking._id, 'reject-payment')}>Reject Payment</button>
        </div>
      )}
    </div>
  );
}

function TicketList({ tickets, userReplies, onReplyChange, onSendReply }) {
  return (
    <div className="list compact-list">
      {tickets.map((ticket) => (
        <div className="item" key={ticket._id}>
          <h2>{ticket.subject}</h2>
          <p>{ticket.message}</p>
          <p>Status {ticket.status}</p>
          <p>Reply {ticket.adminReply || '-'}</p>
          <p>Your Reply {ticket.userReply || '-'}</p>
          {onSendReply && (
            <>
              <label>Your Reply</label>
              <textarea
                value={userReplies[ticket._id] || ''}
                onChange={(event) => onReplyChange({ ...userReplies, [ticket._id]: event.target.value })}
                placeholder="Write your reply"
              />
              <button type="button" onClick={() => onSendReply(ticket._id)}>Send Reply</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function SummaryCard({ title, value, detail }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <p className="summary">{value}</p>
      <p>{detail}</p>
    </div>
  );
}

export default App;
