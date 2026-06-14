import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { packagesAPI } from '../services/api';
import { localDB } from '../services/localStorage';

function Dashboard() {
  const [packages, setPackages] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const navigate = useNavigate();

  useEffect(() => {
    window.addEventListener('online', () => setIsOnline(true));
    window.addEventListener('offline', () => setIsOnline(false));
    loadPackages();

    return () => {
      window.removeEventListener('online', () => {});
      window.removeEventListener('offline', () => {});
    };
  }, []);

  useEffect(() => {
    if (isOnline) syncData();
  }, [isOnline]);

  const loadPackages = async () => {
    try {
      const response = await packagesAPI.getAll({
        search: search || undefined,
        status: statusFilter || undefined
      });
      setPackages(response.data);
      localDB.savePackages(response.data);
    } catch (err) {
      const local = localDB.getPackages();
      if (local.length > 0) setPackages(local);
    }
  };

  const syncData = async () => {
    const pending = localDB.getPending();
    if (pending.length > 0) {
      try {
        await packagesAPI.sync(pending);
        localDB.clearPending();
        loadPackages();
      } catch (err) {
        console.log('Sync failed, will retry');
      }
    }
  };

  const updateStatus = async (id, newStatus) => {
    if (isOnline) {
      try {
        await packagesAPI.updateStatus(id, newStatus);
        loadPackages();
      } catch (err) {
        console.error('Update failed');
      }
    } else {
      localDB.updateStatus(id, newStatus);
      setPackages(packages.map(p =>
        p.id === id ? {...p, status: newStatus} : p
      ));
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffa726',
      in_delivery: '#42a5f5',
      delivered: '#66bb6a',
      failed: '#ef5350'
    };
    return colors[status] || '#999';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Oczekuje',
      in_delivery: 'W dostawie',
      delivered: 'Dostarczona',
      failed: 'Nieudana'
    };
    return labels[status] || status;
  };

  return (
    <div className="dashboard">
      <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '20px'}}>
        <h1>Moje paczki</h1>
        <span className="online-badge" style={{
          background: isOnline ? '#e8f5e9' : '#ffebee',
          color: isOnline ? '#2e7d32' : '#c62828'
        }}>
          {isOnline ? 'Online' : 'Offline'}
        </span>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Szukaj po numerze, odbiorcy..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); loadPackages(); }}
        />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); loadPackages(); }}>
          <option value="">Wszystkie statusy</option>
          <option value="pending">Oczekujace</option>
          <option value="in_delivery">W dostawie</option>
          <option value="delivered">Dostarczone</option>
          <option value="failed">Nieudane</option>
        </select>
      </div>

      <div className="packages-grid">
        {packages.map(pkg => (
          <div key={pkg.id} className="package-card" onClick={() => navigate(`/package/${pkg.id}`)}>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '10px'}}>
              <strong>{pkg.tracking_number}</strong>
              <span className="status-badge" style={{background: getStatusColor(pkg.status)}}>
                {getStatusLabel(pkg.status)}
              </span>
            </div>
            <p><strong>Odbiorca:</strong> {pkg.recipient_name}</p>
            <p><strong>Adres:</strong> {pkg.recipient_address}</p>
            {pkg.weight && <p><strong>Waga:</strong> {pkg.weight}</p>}
            <select
              value={pkg.status}
              onChange={(e) => {
                e.stopPropagation();
                updateStatus(pkg.id, e.target.value);
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <option value="pending">Oczekuje</option>
              <option value="in_delivery">W dostawie</option>
              <option value="delivered">Dostarczona</option>
              <option value="failed">Nieudana</option>
            </select>
          </div>
        ))}
        {packages.length === 0 && (
          <p style={{gridColumn: '1 / -1', textAlign: 'center', padding: '50px', color: '#666'}}>
            Brak paczek do wyswietlenia
          </p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;