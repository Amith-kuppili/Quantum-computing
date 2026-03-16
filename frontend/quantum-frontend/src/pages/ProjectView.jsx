import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { getToken } from '../auth';

export default function ProjectView() {
  const { id } = useParams();
  const token = getToken();
  const [gates, setGates] = useState([]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  const addGate = (name) => setGates(g => [...g, { name, targets: [0] }]);

  const runSim = async () => {
    setError('');
    try {
      await apiRequest('/simulate/run', { method: 'POST', token, body: { project_id: id, num_qubits: 1, gates, shots: 1024, save_result: true } });
      await fetchResults();
      alert('Simulation run complete');
    } catch (err) {
      setError(err.message);
    }
  };

  const fetchResults = useCallback(async () => {
    try {
      const r = await apiRequest(`/results/by_project/${id}`, { token });
      setResults(r.results || []);
    } catch (err) {
      setError(err.message);
    }
  }, [id, token]);

  useEffect(() => { fetchResults(); }, [fetchResults]);

  return (
    <div style={{ maxWidth: 800, margin: '40px auto' }}>
      <h2>Project {id}</h2>
      <div style={{ marginBottom: 12 }}>
        <button onClick={() => addGate('H')}>H</button>
        <button onClick={() => addGate('X')}>X</button>
        <button onClick={() => addGate('Y')}>Y</button>
        <button onClick={() => addGate('Z')}>Z</button>
      </div>
      <button onClick={runSim}>Run Simulation</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <h3>Recent Results</h3>
      <pre>{JSON.stringify(results, null, 2)}</pre>
    </div>
  );
}
