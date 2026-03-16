import React, {useState} from 'react';
import QuantumCanvas from './components/QuantumCanvas';

export default function BlochVisualizer(){
  const [gates, setGates] = useState([{name:'H', target:0}])
  const [bloch, setBloch] = useState({x:0, y:0, z:1})
  const [loading, setLoading] = useState(false)

  async function fetchState(){
    setLoading(true)
    try {
      const res = await fetch('http://localhost:8000/api/statevector', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({gates})
      })
      const data = await res.json()
      if (data.bloch) {
        setBloch(data.bloch)
      }
    } catch (error) {
      console.error('Failed to fetch state:', error)
    } finally {
      setLoading(false)
    }
  }

  function addGate(){
    setGates([...gates, {name:'I', target:0}])
  }

  function removeGate(index){
    setGates(gates.filter((_, i) => i !== index))
  }

  function updateGate(index, field, value){
    const newGates = [...gates]
    newGates[index] = {...newGates[index], [field]: value}
    setGates(newGates)
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Bloch Sphere Visualizer</h2>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Gate Sequence:</label>
        <div className="space-y-2">
          {gates.map((gate, index) => (
            <div key={index} className="flex items-center gap-2">
              <select
                value={gate.name}
                onChange={e => updateGate(index, 'name', e.target.value)}
                className="px-2 py-1 border rounded"
              >
                <option value="I">I (Identity)</option>
                <option value="X">X (Pauli-X)</option>
                <option value="Y">Y (Pauli-Y)</option>
                <option value="Z">Z (Pauli-Z)</option>
                <option value="H">H (Hadamard)</option>
                <option value="S">S (Phase)</option>
                <option value="T">T (T-gate)</option>
              </select>
              <button
                onClick={() => removeGate(index)}
                className="px-2 py-1 bg-red-500 text-white rounded text-sm"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button
          onClick={addGate}
          className="mt-2 px-3 py-1 bg-green-500 text-white rounded text-sm"
        >
          Add Gate
        </button>
      </div>

      <button
        onClick={fetchState}
        disabled={loading}
        className="mt-2 p-2 bg-blue-600 text-white rounded disabled:opacity-50"
      >
        {loading ? 'Computing...' : 'Update State'}
      </button>

      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2">Bloch Sphere</h3>
        <QuantumCanvas bloch={bloch} />
      </div>

      <div className="mt-4 p-3 bg-gray-100 rounded">
        <h4 className="font-medium mb-2">Bloch Vector:</h4>
        <div className="text-sm font-mono">
          X: {bloch.x.toFixed(4)} | Y: {bloch.y.toFixed(4)} | Z: {bloch.z.toFixed(4)}
        </div>
      </div>
    </div>
  )
}