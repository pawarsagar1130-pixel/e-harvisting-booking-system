import React, { useState, useEffect, useContext } from 'react';
import { AuthContext, UIContext } from '../App';
import { getHarvesters } from '../api/harvesters';
import { createBooking, getBookings } from '../api/bookings';

const getCropImage = (cropStr) => {
    if (!cropStr) return '/images/wheat.png';
    const lower = cropStr.toLowerCase();
    if (lower.includes('sugarcane')) return '/images/sugarcane.png';
    if (lower.includes('rice')) return '/images/rice.png';
    if (lower.includes('corn')) return '/images/corn.png';
    if (lower.includes('cotton')) return '/images/cotton.png';
    if (lower.includes('soybean')) return '/images/soybean.png';
    return '/images/wheat.png';
};

const DUMMY_PROVIDERS = [
    { id: 'p1', name: 'Rohit Tarawade', contact: '8010377252' },
    { id: 'p2', name: 'Mahesh Patole', contact: '7498269815' },
    { id: 'p3', name: 'Sagar', contact: '9822208136' }
];

const FarmerDashboard = () => {
    const [activeTab, setActiveTab] = useState('search');
    const [harvesters, setHarvesters] = useState([]);
    const [myBookings, setMyBookings] = useState([]);

    const { language, showToast } = useContext(UIContext);

    // Translations mapping
    const t = {
        searchHarvesters: language === 'MR' ? 'हार्वेस्टर्स शोधा' : 'Search Harvesters',
        myBookings: language === 'MR' ? 'माझे बुकिंग' : 'My Bookings',
        findNearby: language === 'MR' ? 'जवळपासचे हार्वेस्टर्स शोधा' : 'Find Harvesters Nearby',
        farmerMenu: language === 'MR' ? 'शेतकरी मेनू' : 'Farmer Menu',
    };

    // Search filters
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [machineType, setMachineType] = useState('');
    const [selectedCrop, setSelectedCrop] = useState('');

    // Create booking state
    const [selectedHarvester, setSelectedHarvester] = useState(null);
    const [selectedDummyProvider, setSelectedDummyProvider] = useState(DUMMY_PROVIDERS[0].id);
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [bookingCrop, setBookingCrop] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(null); // Added this line

    useEffect(() => {
        if (activeTab === 'search') fetchHarvesters();
        if (activeTab === 'bookings') fetchBookings();
    }, [activeTab]);

    const fetchHarvesters = async () => {
        try {
            const params = { min_price: minPrice, max_price: maxPrice, machine_type: machineType, is_available: true };
            if (selectedCrop) params.supported_crops = selectedCrop;
            const res = await getHarvesters(params);

            let result = selectedCrop ? res.data.filter(h => h.supported_crops.toLowerCase().includes(selectedCrop.toLowerCase())) : res.data;

            // Dummy Data Fallback for Demo
            if (result.length === 0 && !Object.keys(params).some(k => params[k] !== '' && params[k] !== true)) {
                result = [
                    { id: 'dummy1', machine_name: "Combine Harvester", machine_type: "Combine Harvester", supported_crops: "Sugarcane", price_per_hour: 1500, address: "Sonai", location_lat: 20.6, location_lng: 78.9, is_available: true, provider_details: { first_name: "Demo Provider" } },
                    { id: 'dummy2', machine_name: "Mini Harvester", machine_type: "Tractor", supported_crops: "Wheat", price_per_hour: 900, address: "Ahilyanagar", location_lat: 20.7, location_lng: 79.0, is_available: true, provider_details: { first_name: "Demo Provider" } }
                ];
            }

            setHarvesters(result);
        } catch (e) {
            console.error(e);
        }
    };

    const fetchBookings = async () => {
        try {
            const res = await getBookings();
            const demoBookings = JSON.parse(localStorage.getItem('demo_bookings')) || [];
            setMyBookings([...demoBookings, ...res.data]);
        } catch (e) {
            console.error(e);
            const demoBookings = JSON.parse(localStorage.getItem('demo_bookings')) || [];
            setMyBookings(demoBookings);
        }
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!startTime || !endTime || !selectedHarvester) return;

        const t1 = new Date(startTime).getTime();
        const t2 = new Date(endTime).getTime();

        if (t2 <= t1) {
            showToast("End time must be after start time.", "error");
            return;
        }

        const totalHours = Math.max(0.5, (t2 - t1) / (1000 * 60 * 60)).toFixed(2);

        try {
            await createBooking({
                harvester: selectedHarvester.id,
                start_time: startTime,
                end_time: endTime,
                total_hours: totalHours
            });
            showToast('Booking Confirmed successfully!');
            setSelectedHarvester(null);
        } catch (e) {
            if (selectedHarvester.id.toString().startsWith('dummy')) {
                const demoBooking = {
                    id: 'dummy_b_' + Date.now(),
                    harvester_details: selectedHarvester,
                    start_time: startTime,
                    end_time: endTime,
                    target_crop: bookingCrop,
                    total_amount: (selectedHarvester.price_per_hour * totalHours).toFixed(2),
                    status: 'PENDING'
                };
                const existing = JSON.parse(localStorage.getItem('demo_bookings')) || [];
                localStorage.setItem('demo_bookings', JSON.stringify([demoBooking, ...existing]));

                showToast("Booking Confirmed (Demo)", "success");
                setSelectedHarvester(null);
                if (activeTab === 'bookings') fetchBookings();
                return;
            }
            if (e.response && e.response.data) {
                const data = e.response.data;
                let errorMsg = "Booking failed.";
                if (data.non_field_errors) {
                    errorMsg = data.non_field_errors[0];
                } else if (typeof data === 'string') {
                    errorMsg = data;
                } else if (typeof data === 'object') {
                    errorMsg = Object.values(data).flat()[0] || "Booking failed.";
                }
                showToast(errorMsg, "error");
            } else {
                showToast("Booking failed due to overlap or invalid time.", "error");
            }
        }
    };

    const handleFakePayment = (bookingId) => {
        if (bookingId && bookingId.toString().startsWith('dummy')) {
            let demoBookings = JSON.parse(localStorage.getItem('demo_bookings')) || [];
            demoBookings = demoBookings.map(b => b.id === bookingId ? { ...b, status: 'CONFIRMED' } : b);
            localStorage.setItem('demo_bookings', JSON.stringify(demoBookings));
            if (activeTab === 'bookings') fetchBookings();
        }
        showToast("Payment Successful (Demo)", "success");
    };

    return (
        <div className="container-fluid fade-in bg-light" style={{ minHeight: 'calc(100vh - 70px)' }}>
            <div className="row">
                {/* Sidebar */}
                <div className="col-md-3 col-lg-2 sidebar">
                    <div className="d-flex align-items-center mb-4 px-2">
                        <div className="bg-success text-white rounded p-2 me-2 shadow-sm d-flex align-items-center justify-content-center">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-person-badge-fill" viewBox="0 0 16 16">
                                <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2zm4.5 0a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1zM8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6m5 2.755C12.146 12.825 10.623 12 8 12s-4.146.826-5 1.755V14a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1z" />
                            </svg>
                        </div>
                        <h5 className="m-0 fw-bold text-dark">{t.farmerMenu}</h5>
                    </div>

                    <div className="nav flex-column nav-pills mt-2 gap-1">
                        <button className={`nav-link text-start d-flex align-items-center gap-3 ${activeTab === 'search' ? 'active' : ''}`} onClick={() => setActiveTab('search')}>
                            <span>🔍</span> <span className="fw-medium">{t.searchHarvesters}</span>
                        </button>
                        <button className={`nav-link text-start d-flex align-items-center gap-3 ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
                            <span>📅</span> <span className="fw-medium">{t.myBookings}</span>
                        </button>
                    </div>

                    <div className="mt-auto px-3 py-4 text-center mt-5">
                        <div className="p-3 bg-white rounded-3 shadow-sm border" style={{ borderColor: 'rgba(34, 197, 94, 0.2) !important' }}>
                            <h6 className="fw-bold text-success mb-1">{myBookings.length}</h6>
                            <span className="small text-muted fw-medium d-block">Total Bookings</span>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="col-md-9 col-lg-10 p-4">
                    {activeTab === 'search' && (
                        <div className="fade-in">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <div>
                                    <h3 className="fw-bold text-dark mb-1">{t.findNearby}</h3>
                                    <p className="text-muted small m-0">Discover and book the perfect equipment for your harvest.</p>
                                </div>
                            </div>

                            <div className="premium-card p-3 mb-4 bg-white">
                                <div className="row g-3 align-items-end">
                                    <div className="col-md-3">
                                        <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Machine Type</label>
                                        <input type="text" className="modern-input w-100" placeholder="e.g. Tractor" value={machineType} onChange={e => setMachineType(e.target.value)} />
                                    </div>
                                    <div className="col-md-3">
                                        <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Target Crop</label>
                                        <select className="modern-input w-100" value={selectedCrop} onChange={e => setSelectedCrop(e.target.value)}>
                                            <option value="">All Crops</option>
                                            <option value="Wheat">Wheat</option>
                                            <option value="Rice">Rice</option>
                                            <option value="Corn">Corn</option>
                                            <option value="Sugarcane">Sugarcane</option>
                                            <option value="Cotton">Cotton</option>
                                            <option value="Soybean">Soybean</option>
                                        </select>
                                    </div>
                                    <div className="col-md-2">
                                        <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Min Price</label>
                                        <input type="number" className="modern-input w-100" placeholder="₹" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
                                    </div>
                                    <div className="col-md-2">
                                        <label className="form-label small fw-bold text-muted text-uppercase tracking-wider mb-2">Max Price</label>
                                        <input type="number" className="modern-input w-100" placeholder="₹" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
                                    </div>
                                    <div className="col-md-2">
                                        <button className="btn-gradient w-100" style={{ padding: '0.6rem 1rem' }} onClick={fetchHarvesters}>Filter Results</button>
                                    </div>
                                </div>
                            </div>

                            {selectedHarvester && (
                                <div className="card mt-3 bg-light fade-in border-success border-2 shadow-sm p-0 overflow-hidden" style={{ borderRadius: '16px' }}>
                                    <div className="p-4 pb-0">
                                        <h4 className="text-success mb-0">Book {selectedHarvester.machine_name}</h4>
                                    </div>

                                    <div className="p-4">
                                        <div className="row mb-3">
                                            <div className="col-md-6">
                                                <p className="mb-1"><strong>Machine Type:</strong> {selectedHarvester.machine_type}</p>
                                                <p className="mb-1"><strong>{selectedCrop ? 'Selected Crop' : 'Supported Crops'}:</strong> {selectedCrop || selectedHarvester.supported_crops}</p>
                                                <p className="mb-1 d-flex align-items-center flex-wrap">
                                                    <strong className="me-2">Provider:</strong>
                                                    {selectedHarvester.id.toString().startsWith('dummy') ? (
                                                        <select
                                                            className="form-select form-select-sm w-auto d-inline-block"
                                                            value={selectedDummyProvider}
                                                            onChange={e => setSelectedDummyProvider(e.target.value)}
                                                        >
                                                            {DUMMY_PROVIDERS.map(p => (
                                                                <option key={p.id} value={p.id}>{p.name} ({p.contact})</option>
                                                            ))}
                                                        </select>
                                                    ) : (
                                                        <span>{selectedHarvester.provider_details.first_name}</span>
                                                    )}
                                                </p>
                                            </div>
                                            <div className="col-md-6 text-md-end">
                                                <h5 className="text-primary mb-1">₹{selectedHarvester.price_per_hour} <small className="text-muted">/ hour</small></h5>
                                            </div>
                                        </div>

                                        <form onSubmit={handleBooking} className="row g-3 bg-white p-3 rounded shadow-sm border">
                                            <div className="col-md-12">
                                                <label className="fw-bold text-muted small text-uppercase">1. Select Operating Window</label>
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label small">Start Date & Time</label>
                                                <input type="datetime-local" className="form-control" required value={startTime} onChange={e => setStartTime(e.target.value)} />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label small">End Date & Time</label>
                                                <input type="datetime-local" className="form-control" required value={endTime} onChange={e => setEndTime(e.target.value)} />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="form-label small">Target Crop</label>
                                                <select className="form-control" required value={bookingCrop} onChange={e => setBookingCrop(e.target.value)}>
                                                    <option value="" disabled>Select Crop</option>
                                                    {selectedHarvester.supported_crops.split(',').map(crop => crop.trim()).map(c => (
                                                        <option key={c} value={c}>{c}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-md-3 d-flex align-items-end">
                                                <button type="submit" className="btn btn-success w-100 fw-bold shadow-sm">Confirm Booking Request</button>
                                            </div>
                                        </form>
                                        <div className="d-flex justify-content-end mt-3">
                                            <button className="btn btn-outline-secondary btn-sm px-4" onClick={() => setSelectedHarvester(null)}>Cancel</button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="row mt-4">
                                {harvesters.map((h) => (
                                    <div className="col-12 col-md-6 col-lg-4 mb-4" key={h.id}>
                                        <div className="premium-card h-100 d-flex flex-column bg-white">
                                            <div className="position-relative">
                                                <img src="/images/harvester.png" className="w-100" alt="Harvester Machine" style={{ height: '180px', objectFit: 'cover', borderTopLeftRadius: '16px', borderTopRightRadius: '16px' }} />
                                                <div className="position-absolute top-0 end-0 m-2">
                                                    <span className="badge bg-white text-dark shadow-sm border d-flex align-items-center px-2 py-1">
                                                        <span className="text-warning me-1">★</span> 4.8
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="card-body d-flex flex-column p-4 flex-grow-1">
                                                <div className="d-flex justify-content-between align-items-start mb-2">
                                                    <h5 className="fw-bold text-dark m-0 lh-1">{h.machine_name}</h5>
                                                    <span className="badge" style={{ backgroundColor: 'var(--light-green)', color: 'var(--dark-green)' }}>{h.machine_type}</span>
                                                </div>
                                                <p className="small fw-medium text-muted mb-1 d-flex align-items-center">
                                                    <strong className="me-1">Provider:</strong> {h.id.toString().startsWith('dummy') ? DUMMY_PROVIDERS[(h.id - 100) % DUMMY_PROVIDERS.length]?.name : h.provider_details?.first_name}
                                                </p>
                                                <p className="small fw-medium text-muted mb-3 d-flex align-items-center">
                                                    <span className="me-2 text-primary">📍</span> {h.address}
                                                </p>

                                                <div className="bg-light rounded p-2 mb-3">
                                                    <p className="small text-muted mb-0 fw-bold text-uppercase" style={{ fontSize: '0.65rem' }}>{selectedCrop ? 'Target Crop' : 'Supported Crops'}</p>
                                                    <p className="m-0 fw-medium text-dark">{selectedCrop || h.supported_crops}</p>
                                                </div>

                                                <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                                                    <div>
                                                        <span className="text-muted small d-block" style={{ fontSize: '0.7rem' }}>Rate</span>
                                                        <h5 className="text-success m-0 fw-bold px-0 d-inline-flex align-items-end lh-1">
                                                            ₹{h.price_per_hour} <span className="text-muted fw-normal ms-1 fs-6">/hr</span>
                                                        </h5>
                                                    </div>
                                                    <button className="btn-gradient px-4 py-2 small shadow-sm" onClick={() => {
                                                        setSelectedHarvester(h);
                                                        setBookingCrop(selectedCrop || h.supported_crops.split(',')[0].trim());
                                                    }}>Book Now</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'bookings' && (
                        <div className="fade-in">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <div>
                                    <h3 className="fw-bold text-dark mb-1">My Bookings</h3>
                                    <p className="text-muted small m-0">Track and manage your upcoming harvest appointments.</p>
                                </div>
                            </div>

                            {myBookings.length === 0 ? (
                                <div className="premium-card p-5 text-center bg-white">
                                    <h5 className="text-muted">No bookings found.</h5>
                                    <p className="small text-muted">Head over to the Search tab to find a harvester nearby!</p>
                                    <button className="btn-gradient px-4 py-2 mt-3" onClick={() => setActiveTab('search')}>Find Harvesters</button>
                                </div>
                            ) : (
                                <div className="premium-card bg-white table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead className="table-light">
                                            <tr>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 px-4 border-0">Machine</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 border-0">Start / End Time</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 border-0">Total Cost</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 border-0">Status</th>
                                                <th className="text-uppercase text-muted small fw-bold tracking-wider py-3 pe-4 text-end border-0">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {myBookings.map(b => (
                                                <tr key={b.id}>
                                                    <td className="px-4 py-3">
                                                        <div className="d-flex align-items-center">
                                                            <div className="bg-light rounded p-2 me-3">
                                                                <span className="fs-4">🚜</span>
                                                            </div>
                                                            <div>
                                                                <h6 className="mb-0 fw-bold">{b.harvester_details?.machine_name || 'Machine'}</h6>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="small fw-medium text-dark">{new Date(b.start_time).toLocaleString()}</div>
                                                        <div className="small text-muted">to {new Date(b.end_time).toLocaleString()}</div>
                                                    </td>
                                                    <td className="py-3 fw-bold text-success">₹{b.total_amount}</td>
                                                    <td className="py-3">
                                                        <span className={`badge ${b.status === 'CONFIRMED' ? 'bg-success' : b.status === 'PENDING' ? 'bg-warning text-dark' : 'bg-secondary'}`} style={{ padding: '6px 12px' }}>
                                                            {b.status}
                                                        </span>
                                                    </td>
                                                    <td className="pe-4 py-3 text-end">
                                                        {b.status === 'PENDING' && (
                                                            <button className="btn btn-sm btn-outline-success fw-bold rounded-pill px-3" onClick={() => setShowPaymentModal(b.id)}>
                                                                Pay via PhonePe
                                                            </button>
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
                </div>
            </div>

            {/* Payment Modal Overlay */}
            {showPaymentModal && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="premium-card modal-content border-0">
                            <div className="modal-header pb-2 border-bottom-0">
                                <h5 className="modal-title text-dark ms-auto me-auto d-flex align-items-center fw-bold mt-2">
                                    <span style={{ color: 'white', backgroundColor: '#5f259f', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: '8px' }}>पे</span>
                                    PhonePe
                                </h5>
                                <button type="button" className="btn-close m-0 position-absolute" style={{ right: '20px', top: '20px' }} onClick={() => setShowPaymentModal(null)}></button>
                            </div>
                            <div className="modal-body text-center pt-0">
                                <p className="text-secondary fw-bold mb-3 small tracking-wider">SECURE PAYMENT INITIATED</p>
                                <p className="mb-4 text-muted small">Scan the QR Code below using your PhonePe app.</p>

                                <div className="border border-2 rounded-4 p-3 d-inline-block mb-4 bg-white shadow-sm" style={{ borderColor: 'rgba(34, 197, 94, 0.4) !important' }}>
                                    <img src="/images/phonepe_mahesh.png" alt="QR Code" style={{ width: '250px', height: '250px', objectFit: 'contain' }} />
                                </div>

                                <div className="bg-light rounded p-2 mb-2 d-inline-block mx-auto rounded-pill px-4">
                                    <span className="text-muted small me-2">PAYMENT TO:</span>
                                    <span className="fw-bold text-dark">MAHESH CHAMPALAL PATOLE</span>
                                </div>
                            </div>
                            <div className="modal-footer justify-content-center border-top-0 pt-0 pb-4">
                                <button type="button" className="btn-gradient w-100 mx-3 py-2" onClick={() => {
                                    handleFakePayment(showPaymentModal);
                                    setShowPaymentModal(null);
                                }}>
                                    Confirm Payment Completed
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FarmerDashboard;
