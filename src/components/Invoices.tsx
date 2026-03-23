import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { format } from 'date-fns';
import { Download, CheckSquare, Square, FileText } from 'lucide-react';
import jsPDF from 'jspdf';

export default function Invoices() {
  const { timeEntries, clients, projects, settings } = useAppContext();
  
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedEntries, setSelectedEntries] = useState<Set<string>>(new Set());
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleClientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedClientId(e.target.value);
    setSelectedEntries(new Set());
  };

  const clientEntries = timeEntries.filter(entry => {
    if (entry.clientId !== selectedClientId) return false;
    if (startDate) {
      const [year, month, day] = startDate.split('-').map(Number);
      const localStart = new Date(year, month - 1, day, 0, 0, 0, 0);
      if (entry.startTime < localStart.getTime()) return false;
    }
    if (endDate) {
      const [year, month, day] = endDate.split('-').map(Number);
      const localEnd = new Date(year, month - 1, day, 23, 59, 59, 999);
      if (entry.startTime > localEnd.getTime()) return false;
    }
    return true;
  });
  const selectedClientEntries = clientEntries.filter(e => selectedEntries.has(e.id));
  
  const totalSelectedEarned = selectedClientEntries.reduce((sum, e) => sum + e.earned, 0);
  const totalSelectedMs = selectedClientEntries.reduce((sum, e) => sum + e.durationMs, 0);
  const totalSelectedHours = (totalSelectedMs / (1000 * 60 * 60)).toFixed(2);

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedEntries);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedEntries(newSet);
  };

  const selectAll = () => {
    if (selectedEntries.size === clientEntries.length) {
      setSelectedEntries(new Set());
    } else {
      setSelectedEntries(new Set(clientEntries.map(e => e.id)));
    }
  };

  const generatePDF = () => {
    if (selectedEntries.size === 0) return;
    
    const client = clients.find(c => c.id === selectedClientId);
    const clientName = client ? client.name : 'Unknown Client';
    const entriesToInvoice = clientEntries.filter(e => selectedEntries.has(e.id));
    
    const doc = new jsPDF();
    
    // Aesthetic Styling Constants
    const primaryColor: [number, number, number] = [99, 102, 241]; // Indigo
    const textColor: [number, number, number] = [30, 41, 59]; // Slate

    // Header
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("INVOICE", 20, 25);
    
    // Issuer vs Client
    doc.setTextColor(...textColor);
    doc.setFontSize(12);
    
    doc.setFont("helvetica", "bold");
    doc.text("From:", 20, 55);
    doc.setFont("helvetica", "normal");
    doc.text(`${settings.profileName} - ${settings.profileRole}`, 20, 62);
    
    doc.setFont("helvetica", "bold");
    doc.text("Billed To:", 120, 55);
    doc.setFont("helvetica", "normal");
    doc.text(clientName, 120, 62);

    doc.setFont("helvetica", "bold");
    doc.text("Date:", 120, 72);
    doc.setFont("helvetica", "normal");
    doc.text(format(new Date(), 'MMMM d, yyyy'), 120, 79);

    // Table Header
    let startY = 100;
    doc.setFillColor(241, 245, 249);
    doc.rect(20, startY - 8, 170, 12, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Description", 25, startY);
    doc.text("Date", 110, startY);
    doc.text("Hours", 145, startY);
    doc.text("Total", 175, startY);
    
    // Table Line Items
    doc.setFont("helvetica", "normal");
    startY += 10;
    
    entriesToInvoice.forEach(entry => {
      const hours = (entry.durationMs / (1000 * 60 * 60)).toFixed(2);
      const total = `${settings.currency}${entry.earned.toFixed(2)}`;
      const date = format(new Date(entry.startTime), 'MMM d, yyyy');
      const desc = entry.description || "Untitled Task";
      const project = projects.find(p => p.id === entry.projectId)?.name || "";
      const fullDesc = doc.splitTextToSize(`${project ? `[${project}] ` : ''}${desc}`, 80);

      const heightNeeded = Math.max(fullDesc.length * 5, 5);

      if (startY + heightNeeded > 270) {
        doc.addPage();
        startY = 20;
      }

      doc.text(fullDesc, 25, startY);
      doc.text(date, 110, startY);
      doc.text(hours, 145, startY);
      doc.text(total, 175, startY);
      
      startY += heightNeeded + 5;
    });

    // Totals
    startY += 10;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.5);
    doc.line(140, startY, 190, startY);
    
    startY += 8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Total Hours:", 140, startY);
    doc.text(`${totalSelectedHours}h`, 175, startY);

    startY += 8;
    doc.text("Balance Due:", 140, startY);
    doc.text(`${settings.currency}${totalSelectedEarned.toFixed(2)}`, 175, startY);

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.setFont("helvetica", "normal");
    doc.text("Thank you for your business!", 105, 280, { align: "center" });

    doc.save(`Invoice_${clientName.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd')}.pdf`);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount).replace('$', settings.currency);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>Invoices</h1>
          <p>Generate precise PDF invoices from your tracked time.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', alignItems: 'flex-end' }}>
          <div className="input-group" style={{ margin: 0, flex: '1 1 200px', maxWidth: '300px' }}>
            <label>Select Client to Invoice</label>
            <select 
              className="input-field"
              value={selectedClientId}
              onChange={handleClientChange}
            >
              <option value="">Choose a client...</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div className="input-group" style={{ margin: 0 }}>
              <label>From Date</label>
              <input 
                type="date" 
                className="input-field" 
                value={startDate} 
                onChange={e => {
                  setStartDate(e.target.value);
                  setSelectedEntries(new Set());
                }}
              />
            </div>
            <div className="input-group" style={{ margin: 0 }}>
              <label>To Date</label>
              <input 
                type="date" 
                className="input-field" 
                value={endDate} 
                onChange={e => {
                  setEndDate(e.target.value);
                  setSelectedEntries(new Set());
                }}
              />
            </div>
            {(startDate || endDate) && (
              <button 
                onClick={() => { setStartDate(''); setEndDate(''); setSelectedEntries(new Set()); }}
                style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', padding: '0.5rem', marginBottom: '0.25rem' }}
              >
                Clear
              </button>
            )}
          </div>
          
          <div style={{ marginLeft: 'auto', marginTop: '1rem' }}>
            <button 
              className="btn btn-primary" 
              disabled={selectedEntries.size === 0}
              onClick={generatePDF}
            >
              <Download size={20} /> Generate PDF
            </button>
          </div>
        </div>

        {selectedClientId ? (
          clientEntries.length > 0 ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.25rem' }}>Uninvoiced Time</h3>
                <div style={{ display: 'flex', gap: '1.5rem', fontWeight: 600, fontSize: '1.25rem' }}>
                  <div style={{ color: 'var(--accent-primary)' }}>
                    {totalSelectedHours}h Selected
                  </div>
                  <div style={{ color: 'var(--success)' }}>
                    {formatCurrency(totalSelectedEarned)} Total
                  </div>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--bg-glass-border)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '1rem', width: '50px' }}>
                        <button onClick={selectAll} style={{ color: 'var(--text-primary)' }}>
                          {selectedEntries.size === clientEntries.length ? <CheckSquare size={20} /> : <Square size={20} />}
                        </button>
                      </th>
                      <th style={{ padding: '1rem' }}>Task</th>
                      <th style={{ padding: '1rem' }}>Project</th>
                      <th style={{ padding: '1rem' }}>Date</th>
                      <th style={{ padding: '1rem' }}>Duration</th>
                      <th style={{ padding: '1rem', textAlign: 'right' }}>Earned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientEntries.map(entry => {
                      const isSelected = selectedEntries.has(entry.id);
                      return (
                        <tr key={entry.id} style={{ borderBottom: '1px solid var(--bg-glass-border)', background: isSelected ? 'rgba(99, 102, 241, 0.05)' : 'transparent' }}>
                          <td style={{ padding: '1rem' }}>
                            <button onClick={() => toggleSelection(entry.id)} style={{ color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
                              {isSelected ? <CheckSquare size={20} /> : <Square size={20} />}
                            </button>
                          </td>
                          <td style={{ padding: '1rem', fontWeight: 500 }}>{entry.description || 'Untitled Task'}</td>
                          <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{projects.find(p => p.id === entry.projectId)?.name || '-'}</td>
                          <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{format(new Date(entry.startTime), 'MMM d, yyyy')}</td>
                          <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{(entry.durationMs / (1000 * 60 * 60)).toFixed(2)}h</td>
                          <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600, color: 'var(--success)' }}>{formatCurrency(entry.earned)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
              <FileText size={48} style={{ margin: '0 auto 1rem', opacity: 0.2 }} />
              <p>This client has no logged time entries yet.</p>
            </div>
          )
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
            <p>Please select a client to view and invoice their time entries.</p>
          </div>
        )}
      </div>
    </div>
  );
}
