import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RecordsTable from './RecordsTable';
import InventoryRecordService from '../services/inventoryRecordService';
import './DayRecordsPage.css';

const DayRecordsPage = () => {
  const navigate = useNavigate();
  const [date, setDate] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Helper: get today's date string in LOCAL time (YYYY-MM-DD)
  const getTodayLocal = () => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const fetchData = async () => {
    if (!date) {
      setError('Please select a date');
      return;
    }

    setLoading(true);
    setError('');

    try {
      console.log('🔍 Fetching records for date (day view):', date);
      // API usage: view=day with exact date string (YYYY-MM-DD)
      const response = await InventoryRecordService.getRecords({
        view: 'day',
        date: date,
        limit: 10000
      });
      
      if (response.success) {
        setRecords(response.data || []);
      } else {
        setError(response.message || 'Failed to fetch records');
      }
    } catch (err) {
      console.error('🔍 Fetch error:', err);
      setError('Error fetching records: ' + err.message);
    } finally {
      setLoading(false);
    }
  };



  const handleBackClick = () => {
    navigate('/inventory-records');
  };

  return (
    <div className="day-records-page">
      <div className="page-header">
        <button className="back-button" onClick={handleBackClick}>
          <i className="fas fa-arrow-left"></i>
          Back to Records
        </button>
        <h2 className="page-title">Day Wise Records</h2>
      </div>

      <div className="page-content">
        <div className="controls-section">
          <div className="date-controls">
            <div className="input-group">
              <label htmlFor="date-input">Select Date:</label>
              <input
                id="date-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="date-input"
                max={getTodayLocal()}
              />
            </div>
            <button 
              onClick={fetchData} 
              className="show-button"
              disabled={loading || !date}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Loading...
                </>
              ) : (
                <>
                  <i className="fas fa-search"></i>
                  Show Records
                </>
              )}
            </button>
            
            {/* Refresh Records button removed (generateMissing disabled) */}
          </div>
        </div>



        {error && (
          <div className="error-message">
            <i className="fas fa-exclamation-triangle"></i>
            {error}
          </div>
        )}

        {records.length > 0 && (
          <div className="results-section">
            <div className="results-header">
              <h3>Records for {new Date(date).toLocaleDateString()}</h3>
              <span className="record-count">{records.length} records found</span>
            </div>
            <RecordsTable view="day" data={records} />
          </div>
        )}

        {!loading && date && records.length === 0 && !error && (
          <div className="no-records">
            <i className="fas fa-inbox"></i>
            <h3>No Records Found</h3>
            <p>No inventory records found for the selected date.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DayRecordsPage;
