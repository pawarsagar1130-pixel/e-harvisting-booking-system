import React, { useState, useEffect, useContext } from 'react';
import { AuthContext, UIContext } from '../App';
import { getHarvesters, createHarvester, updateHarvester } from '../api/harvesters';
import { getBookings, updateBookingStatus } from '../api/bookings';

const ProviderDashboard = () => {
    const [activeTab, setActiveTab] = useState('harvesters');
    const { showToast } = useContext(UIContext);

    // Harvesters state
    const [myHarvesters, setMyHarvesters] = useState([]);
    const [newHarvester, setNewHarvester] = useState({ machine_name: '', machine_type: 'Tractor', supported_crops: 'Wheat, Rice', price_per_hour: '', address: '', location_lat: 20.0, location_lng: 78.0 });
    const [showAddForm, setShowAddForm] = useState(false);

    // Bookings state
    const [bookingRequests, setBookingRequests] = useState([]);

    useEffect(() => {
        if (activeTab === 'harvesters') fetchMyHarvesters();
        if (activeTab === 'requests') fetchRequests();
    }, [activeTab]);

    const fetchMyHarvesters = async () => {
        try {
            // Assuming GET harvesters respects IsProviderOrReadOnly and returns all if provider? 
            // Actually backend limits bookings but HarvestersViewSet returns all by default.
            // Filtering handled manually or through backend if we pass provider ID. 
            // For now we get all and let backend handle permissions or filter frontend:
            const res = await getHarvesters();
            const user_id = JSON.parse(atob(localStorage.getItem('access_token').split('.')[1])).user_id;
            setMyHarvesters(res.data.filter(h => h.provider === user_id));
        } catch (e) {
            console.error(e);
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await getBookings(); // Automatically returns bookings for this provider's harvesters
            setBookingRequests(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    const handleAddHarvester = async (e) => {
        e.preventDefault();
        try {
            await createHarvester(newHarvester);
            setShowAddForm(false);
            fetchMyHarvesters();
            setNewHarvester({ machine_name: '', machine_type: 'Tractor', supported_crops: 'Wheat, Rice', price_per_hour: '', address: '', location_lat: 20.0, location_lng: 78.0 });
            showToast("Harvester added successfully!", "success");
        } catch (e) {
            showToast('Error adding harvester', "error");
        }
    };

    const toggleAvailability = async (harvester) => {
        try {
            await updateHarvester(harvester.id, { is_available: !harvester.is_available });
            fetchMyHarvesters();
        } catch (e) {
            console.error(e);
        }
    };

    const handleBookingAction = async (id, status) => {
        try {
            await updateBookingStatus(id, status);
            showToast(`Status updated to ${status}`, "success");
            fetchRequests(); // refresh
        } catch (e) {
            showToast("Error updating status", "error");
        }
    };

    return (
        <div className="container-fluid fade-in bg-light" style={{ minHeight: 'calc(100vh - 70px)' }}>
            <div className="row">
                {/* Sidebar */}
                <div className="col-md-3 col-lg-2 sidebar">
                    <div className="d-flex align-items-center mb-4 px-2">
                        <div className="bg-success text-white rounded p-2 me-2 shadow-sm d-flex align-items-center justify-content-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-briefcase-fill" viewBox="0 0 16 16">
                                <path d="M6.5 1A1.5 1.5 0 0 0 5 2.5V3H1.5A1.5 1.5 0 0 0 0 4.5v1.384l7.614 2.03a1.5 1.5 0 0 0 .772 0L16 5.884V4.5A1.5 1.5 0 0 0 14.5 3H11v-.5A1.5 1.5 0 0 0 9.5 1h-3zm0 1h3a.5.5 0 0 1 .5.5V3H6v-.5a.5.5 0 0 1 .5-.5z" />
                                <path d="M0 12.5A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5V6.85L8.129 8.947a.5.5 0 0 1-.258 0L0 6.85v5.65z" />
                            </svg>
                        </div>
                        <h5 className="m-0 fw-bold text-dark">Provider Menu</h5>
                    </div>

                    <div className="nav flex-column nav-pills mt-2 gap-1">
                        <button className={`nav-link text-start d-flex align-items-center gap-3 ${activeTab === 'harvesters' ? 'active' : ''}`} onClick={() => setActiveTab('harvesters')}>
                            <span>🚜</span> <span className="fw-medium">My Harvesters</span>
                        </button>
                        <button className={`nav-link text-start d-flex align-items-center gap-3 ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>
                            <span>📥</span> <span className="fw-medium">Booking Requests</span>
                        </button>
                        <button className={`nav-link text-start d-flex align-items-center gap-3 ${activeTab === 'earnings' ? 'active' : ''}`} onClick={() => setActiveTab('earnings')}>
                            <span>💸</span> <span className="fw-medium">Earnings Dashboard</span>
                        </button>
                    </div>

                    <div className="mt-auto px-3 py-4 text-center mt-5">
                        <div className="p-3 bg-white rounded-3 shadow-sm border" style={{ borderColor: 'rgba(34, 197, 94, 0.2) !important' }}>
                            <h6 className="fw-bold text-success mb-1">₹{bookingRequests.filter(r => r.status === 'COMPLETED' || r.status === 'CONFIRMED').reduce((acc, curr) => acc + parseFloat(curr.total_amount), 0).toFixed(2)}</h6>
                            <span className="small text-muted fw-medium d-block">Expected Revenue</span>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="col-md-9 col-lg-10 p-4">
                    {activeTab === 'harvesters' && (
                        <div className="fade-in">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <div>
                                    <h3 className="fw-bold text-dark mb-1">My Harvesters</h3>
                                    <p className="text-muted small m-0">Manage your available equipment fleet.</p>
                                </div>
                                <button className="btn-gradient px-4 py-2 shadow-sm" onClick={() => setShowAddForm(!showAddForm)}>
                                    {showAddForm ? 'Cancel Application' : '+ Add Harvester'}
                                </button>
                            </div>

                            {showAddForm && (
                                <div className="premium-card p-4 mb-4 bg-white fade-in border-success">
                                    <h5 className="mb-4 fw-bold">Add New Machine</h5>
                                    <form onSubmit={handleAddHarvester} className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Machine Name</label>
                                            <input type="text" className="modern-input w-100" required value={newHarvester.machine_name} onChange={e => setNewHarvester({ ...newHarvester, machine_name: e.target.value })} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Machine Type</label>
                                            <select className="modern-input w-100" value={newHarvester.machine_type} onChange={e => setNewHarvester({ ...newHarvester, machine_type: e.target.value })}>
                                                <option value="Tractor">Tractor</option>
                                                <option value="Combine Harvester">Combine Harvester</option>
                                                <option value="Forage Harvester">Forage Harvester</option>
                                            </select>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Supported Crops</label>
                                            <input type="text" className="modern-input w-100" placeholder="e.g. Wheat, Rice, Corn" required value={newHarvester.supported_crops} onChange={e => setNewHarvester({ ...newHarvester, supported_crops: e.target.value })} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Price Per Hour (₹)</label>
                                            <input type="number" className="modern-input w-100" required value={newHarvester.price_per_hour} onChange={e => setNewHarvester({ ...newHarvester, price_per_hour: e.target.value })} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Location Area</label>
                                            <input type="text" className="modern-input w-100" required value={newHarvester.address} onChange={e => setNewHarvester({ ...newHarvester, address: e.target.value })} />
                                        </div>
                                        <div className="col-md-3">
                                            <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Latitude</label>
                                            <input type="number" step="any" className="modern-input w-100" value={newHarvester.location_lat} onChange={e => setNewHarvester({ ...newHarvester, location_lat: e.target.value })} />
                                        </div>
                                        <div className="col-md-3">
                                            <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Longitude</label>
                                            <input type="number" step="any" className="modern-input w-100" value={newHarvester.location_lng} onChange={e => setNewHarvester({ ...newHarvester, location_lng: e.target.value })} />
                                        </div>
                                        <div className="col-12 mt-4 text-end border-top pt-3">
                                            <button type="submit" className="btn-gradient px-4 py-2">Save Harvester</button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            <div className="row mt-4">
                                {myHarvesters.length === 0 ? (
                                    <div className="col-12 text-center p-5 bg-white premium-card">
                                        <p className="text-muted m-0">You haven't added any harvesters yet.</p>
                                    </div>
                                ) : myHarvesters.map(h => (
                                    <div className="col-md-6 mb-4" key={h.id}>
                                        <div className="premium-card p-4 h-100 border-start border-4 border-success d-flex flex-column">
                                            <div className="d-flex justify-content-between align-items-start mb-2">
                                                <h5 className="fw-bold m-0 lh-1">{h.machine_name}</h5>
                                                <span className={`badge ${h.is_available ? 'bg-success' : 'bg-danger'}`}>
                                                    {h.is_available ? 'Available' : 'Unavailable'}
                                                </span>
                                            </div>
                                            <p className="text-muted small mb-3">{h.machine_type}</p>

                                            <div className="bg-light rounded p-2 mb-3">
                                                <p className="small text-muted mb-0 fw-bold text-uppercase" style={{ fontSize: '0.65rem' }}>Supported Crops</p>
                                                <p className="m-0 fw-medium text-dark">{h.supported_crops}</p>
                                            </div>

                                            <div className="mb-3">
                                                <p className="mb-1 fw-bold text-success">₹{h.price_per_hour} <span className="text-muted fw-normal small">/hr</span></p>
                                                <p className="small text-muted m-0">📍 {h.address}</p>
                                            </div>

                                            <div className="mt-auto border-top pt-3">
                                                <button className={`btn w-100 btn-sm ${h.is_available ? 'btn-outline-danger' : 'btn-outline-success'} fw-bold p-2`} onClick={() => toggleAvailability(h)}>
                                                    Mark as {h.is_available ? 'Unavailable' : 'Available'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'requests' && (
                        <div className="fade-in">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <div>
                                    <h3 className="fw-bold text-dark mb-1">Booking Requests</h3>
                                    <p className="text-muted small m-0">Review pending jobs and active harvests.</p>
                                </div>
                            </div>

                            {bookingRequests.length === 0 ? (
                                <div className="premium-card p-5 text-center bg-white">
                                    <h5 className="text-muted">No requests found.</h5>
                                    <p className="small text-muted mb-0">You're all caught up on pending work.</p>
                                </div>
                            ) : (
                                <div className="premium-card bg-white table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 px-4 border-0">Machine</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 border-0">Farmer Details</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 border-0">Schedule</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 border-0">Est. Revenue</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 border-0">Status</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 pe-4 text-end border-0">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bookingRequests.map(r => (
                                                <tr key={r.id}>
                                                    <td className="px-4 py-3 fw-bold">{r.harvester_details?.machine_name || 'Machine'}</td>
                                                    <td className="py-3">
                                                        <div className="fw-medium text-dark">{r.farmer_details?.first_name} {r.farmer_details?.last_name}</div>
                                                        <div className="small text-muted">📞 {r.farmer_details?.phone_number || 'N/A'}</div>
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="small text-dark">From: <span className="fw-medium">{new Date(r.start_time).toLocaleString()}</span></div>
                                                        <div className="small text-muted">To: <span className="fw-medium">{new Date(r.end_time).toLocaleString()}</span></div>
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="fw-bold text-success">₹{r.total_amount}</div>
                                                        <div className="small text-muted">{r.total_hours} hr</div>
                                                    </td>
                                                    <td className="py-3">
                                                        <span className={`badge ${r.status === 'CONFIRMED' ? 'bg-success' : r.status === 'PENDING' ? 'bg-warning text-dark' : 'bg-secondary'}`} style={{ padding: '6px 12px' }}>
                                                            {r.status}
                                                        </span>
                                                    </td>
                                                    <td className="pe-4 py-3 text-end">
                                                        {r.status === 'PENDING' && (
                                                            <div className="d-flex gap-2 justify-content-end">
                                                                <button className="btn btn-sm btn-success fw-bold rounded px-3" onClick={() => handleBookingAction(r.id, 'CONFIRMED')}>Accept</button>
                                                                <button className="btn btn-sm btn-outline-danger fw-bold rounded px-3" onClick={() => handleBookingAction(r.id, 'REJECTED')}>Reject</button>
                                                            </div>
                                                        )}
                                                        {r.status === 'CONFIRMED' && (
                                                            <button className="btn btn-sm btn-primary fw-bold rounded px-3" onClick={() => handleBookingAction(r.id, 'COMPLETED')}>Mark Completed</button>
                                                        )}
                                                        {r.status !== 'PENDING' && r.status !== 'CONFIRMED' && (
                                                            <span className="text-muted small">Processed</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'earnings' && (
                        <div className="fade-in">
                            <h3 className="fw-bold text-dark mb-4">Earnings Overview</h3>
                            <div className="row mt-4">
                                <div className="col-md-4">
                                    <div className="premium-card p-4 text-center border-bottom border-4 border-success mb-4 text-success bg-white h-100 d-flex flex-column justify-content-center">
                                        <h2 className="display-5 fw-bold mb-2">₹{bookingRequests.filter(r => r.status === 'COMPLETED' || r.status === 'CONFIRMED').reduce((acc, curr) => acc + parseFloat(curr.total_amount), 0).toFixed(2)}</h2>
                                        <p className="mb-0 fw-medium small text-uppercase tracking-wider">Total Expected Revenue</p>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="premium-card p-4 text-center mb-4 bg-white h-100 d-flex flex-column justify-content-center">
                                        <h2 className="display-5 fw-bold text-dark mb-2">{bookingRequests.filter(r => r.status === 'COMPLETED').length}</h2>
                                        <p className="mb-0 fw-medium text-muted small text-uppercase tracking-wider">Completed Jobs</p>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="premium-card p-4 text-center mb-4 bg-white h-100 d-flex flex-column justify-content-center">
                                        <h2 className="display-5 fw-bold text-primary mb-2">{myHarvesters.length}</h2>
                                        <p className="mb-0 fw-medium text-muted small text-uppercase tracking-wider">Total Harvesters</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProviderDashboard;
