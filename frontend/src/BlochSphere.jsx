import React, {useState} from 'react';


export default function BlochVisualizer(){
const [theta, setTheta] = useState(Math.PI/4)
const [phi, setPhi] = useState(Math.PI/2)


async function fetchState(){
const res = await fetch('http://localhost:8000/api/statevector', {
method: 'POST',
headers: {'Content-Type': 'application/json'},
body: JSON.stringify({theta, phi})
})
const data = await res.json()
console.log(data)
// TODO: convert to 3D point and render via canvas or react-three-fiber
}


return (
<div className="p-4">
<div>Theta: <input type="range" min={0} max={3.1416} step={0.01} value={theta} onChange={e=>setTheta(parseFloat(e.target.value))} /></div>
<div>Phi: <input type="range" min={0} max={6.2832} step={0.01} value={phi} onChange={e=>setPhi(parseFloat(e.target.value))} /></div>
<button onClick={fetchState} className="mt-2 p-2 bg-blue-600 text-white rounded">Update</button>
<div id="bloch-canvas" className="mt-4">(Bloch sphere will render here)</div>
</div>
)
}