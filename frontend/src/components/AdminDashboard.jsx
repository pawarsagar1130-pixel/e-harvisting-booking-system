import React, { useState, useEffect } from 'react';
import { getAdminStats } from '../api/admin';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const res = await getAdminStats();
            setStats(res.data);
        } catch (e) {
            console.error(e);
        }
    };

    if (!stats) return <div className="p-5 text-center">Loading Admin Stats...</div>;

    return (
        <div className="container mt-5 fade-in">
            <h2 className="mb-4 text-primary">Platform Overview</h2>

            <div className="row g-4 mb-5">
                <div className="col-md-4">
                    <div className="card text-center p-4 border-primary border-bottom border-top-0 border-end-0 border-start-0 border-4 shadow-sm h-100">
                        <h5 className="text-muted text-uppercase small font-weight-bold">Total Users</h5>
                        <h1 className="display-4 font-weight-bold text-dark">{stats.total_users}</h1>
                        <div className="d-flex justify-content-center gap-3 mt-2">
                            <span className="badge bg-secondary">{stats.total_farmers} Farmers</span>
                            <span className="badge bg-primary">{stats.total_providers} Providers</span>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card text-center p-4 border-success border-bottom border-top-0 border-end-0 border-start-0 border-4 shadow-sm h-100">
                        <h5 className="text-muted text-uppercase small font-weight-bold">Total Platform Bookings</h5>
                        <h1 className="display-4 font-weight-bold text-dark">{stats.total_bookings}</h1>
                        <div className="mt-2">
                            <span className="badge bg-success">{stats.confirmed_bookings} Confirmed/Completed</span>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card text-center p-4 border-warning border-bottom border-top-0 border-end-0 border-start-0 border-4 shadow-sm h-100">
                        <h5 className="text-muted text-uppercase small font-weight-bold">Total Platform Revenue Flow</h5>
                        <h1 className="display-4 font-weight-bold text-dark mb-0">₹{stats.total_revenue.toLocaleString('en-IN')}</h1>
                        <small className="text-muted mt-2">Expected monetary exchange via system bindings</small>
                    </div>
                </div>
            </div>

            <div className="card p-4 shadow-sm">
                <h4 className="mb-3">Quick Actions</h4>
                <div className="d-flex gap-3">
                    <button className="btn btn-outline-primary" onClick={() => alert('Download Users CSV Feature')}>📥 Export Users CSV</button>
                    <button className="btn btn-outline-success" onClick={() => alert('Download Revenue PDF Report')}>📄 Export Revenue PDF</button>
                    <button className="btn btn-outline-secondary" onClick={fetchStats}>🔄 Refresh Stats</button>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
