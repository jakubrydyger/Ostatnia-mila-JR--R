import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { packagesAPI } from '../services/api';

function PackageDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState(null);

  useEffect(() => {
    loadPackage();
  }, [id]);

  const loadPackage = async () => {
    try {
      const response = await packagesAPI.getById(id);
      setPkg(response.data);
    } catch (err) {
      console.error('Failed to load package');
    }
  };

  if (!pkg) return <div style={{padding: '40px', textAlign: 'center'}}>Ladowanie...</div>;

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
    <div className="details-container">
      <button onClick={() => navigate('/dashboard')} className="back-btn">
        ← Powrot do listy
      </button>

      <div className="details-card">
        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center'}}>
          <h2>Paczka: {pkg.tracking_number}</h2>
          <span className="status-badge" style={{background: getStatusColor(pkg.status)}}>
            {getStatusLabel(pkg.status)}
          </span>
        </div>

        <p><strong>Odbiorca:</strong> {pkg.recipient_name}</p>
        <p><strong>Adres:</strong> {pkg.recipient_address}</p>
        {pkg.recipient_phone && <p><strong>Telefon:</strong> {pkg.recipient_phone}</p>}
        {pkg.weight && <p><strong>Waga:</strong> {pkg.weight}</p>}
        {pkg.latitude && pkg.longitude && (
          <p><strong>GPS:</strong> {pkg.latitude}, {pkg.longitude}</p>
        )}
        <p><strong>Status:</strong> {getStatusLabel(pkg.status)}</p>
        <p><strong>Utworzono:</strong> {new Date(pkg.created_at).toLocaleString('pl-PL')}</p>
        <p><strong>Aktualizacja:</strong> {new Date(pkg.updated_at).toLocaleString('pl-PL')}</p>
        {pkg.delivered_at && (
          <p><strong>Dostarczono:</strong> {new Date(pkg.delivered_at).toLocaleString('pl-PL')}</p>
        )}
      </div>
    </div>
  );
}

export default PackageDetails;