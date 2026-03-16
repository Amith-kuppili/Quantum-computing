# backend/qiskit_jobs/simulator.py
from qiskit import QuantumCircuit, transpile
from qiskit_aer import Aer
from qiskit.quantum_info import Statevector
import numpy as np

# helper: compute bloch vector for a single qubit statevector
def bloch_from_statevector(sv):
    # sv: length-2 complex array
    a0, a1 = sv[0], sv[1]
    x = 2 * (a0.conjugate() * a1).real
    y = 2 * (a0.conjugate() * a1).imag
    z = abs(a0)**2 - abs(a1)**2
    return {"x": float(x), "y": float(y), "z": float(z)}

def apply_gate_to_qc(qc, gate):
    name = gate.get("name", "").upper()
    targets = gate.get("targets", [0])
    # support single-qubit and simple 2-qubit gates
    if name == "I":
        return
    if name == "X":
        for t in targets: qc.x(t)
    elif name == "Y":
        for t in targets: qc.y(t)
    elif name == "Z":
        for t in targets: qc.z(t)
    elif name == "H":
        for t in targets: qc.h(t)
    elif name == "S":
        for t in targets: qc.s(t)
    elif name == "T":
        for t in targets: qc.t(t)
    elif name == "CX" or name == "CNOT":
        # expects targets = [control, target]
        qc.cx(targets[0], targets[1])
    elif name == "CZ":
        qc.cz(targets[0], targets[1])
    elif name == "RX":
        theta = float(gate.get("params", {}).get("theta", 0))
        for t in targets: qc.rx(theta, t)
    elif name == "RY":
        theta = float(gate.get("params", {}).get("theta", 0))
        for t in targets: qc.ry(theta, t)
    elif name == "RZ":
        theta = float(gate.get("params", {}).get("theta", 0))
        for t in targets: qc.rz(theta, t)
    else:
        raise ValueError(f"Unsupported gate: {name}")

def simulate_circuit(gates, num_qubits=1, shots=1024, measure=True):
    """
    gates: list of gate dicts: {name: 'H', targets:[0], params: {...}}
    returns:
      {
        "steps": [
           {"step":0, "gate": {...} or null, "statevector": [...], "bloch": {...} or null}
        ],
        "counts": {"00": 10, ...}  (if measure True)
      }
    """
    # build circuit
    qc = QuantumCircuit(num_qubits, num_qubits if measure else 0)

    steps = []
    # initial state
    sv = Statevector.from_instruction(qc)
    step_entry = {
        "step": 0,
        "gate": None,
        "statevector": [{"re": float(complex(a).real), "im": float(complex(a).imag)} for a in sv.data.tolist()],  # JSON friendly
        "bloch": None
    }
    if num_qubits == 1:
        step_entry["bloch"] = bloch_from_statevector(sv.data)
    steps.append(step_entry)

    # apply gates sequentially and capture intermediate statevectors
    for i, gate in enumerate(gates, start=1):
        apply_gate_to_qc(qc, gate)
        sv = Statevector.from_instruction(qc)
        entry = {
            "step": i,
            "gate": gate,
            "statevector": [{"re": float(complex(a).real), "im": float(complex(a).imag)} for a in sv.data.tolist()],
            "bloch": None
        }
        if num_qubits == 1:
            entry["bloch"] = bloch_from_statevector(sv.data)
        steps.append(entry)

    counts = None
    if measure:
        # measure all qubits
        qc.measure(range(num_qubits), range(num_qubits))
        backend = Aer.get_backend("aer_simulator")
        tqc = transpile(qc, backend)
        result = backend.run(tqc, shots=shots).result()
        counts = result.get_counts()
    return {"steps": steps, "counts": counts}
