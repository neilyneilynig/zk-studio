# 🔐 ZK-Studio

**Build and verify zero-knowledge proofs interactively.**

Prove you know something without revealing what it is. Interactive studio for learning and building ZK proofs.

![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)
![Research](https://img.shields.io/badge/cryptography-research-purple.svg)

## 🎯 What are Zero-Knowledge Proofs?

You want to prove you know a secret password, but without revealing it. That's ZK.

**Example**: "I know the secret path through the maze" — prove it without showing the path.

## ✨ Features

- **🎨 Visual Proof Builder** — Drag-and-drop ZK circuit creation
- **🔢 Built-in Protocols** — Schnorr, Fiat-Shamir, zk-SNARKs
- **📊 Interactive Verification** — Step through proof generation
- **🧪 Example Proofs** — Sudoku, password, range proofs
- **🎓 Educational** — Learn ZK crypto interactively
- **🚀 Export** — Circom/Noir compatible circuits

## 🚀 Quick Start

```bash
npm install -g zk-studio
zk-studio

# Opens web interface at http://localhost:3000
```

## 📖 Example: Prove You Know a Password

```typescript
import { ZKProver, ZKVerifier } from 'zk-studio'

// Prover knows the password
const prover = new ZKProver()
const password = "hunter2"

// Generate proof WITHOUT revealing password
const { proof, publicInputs } = prover.proveKnowledge(password)

// Verifier checks proof
const verifier = new ZKVerifier()
const isValid = verifier.verify(proof, publicInputs)

console.log(isValid)  // true
console.log(proof.includes("hunter2"))  // false - password not in proof!
```

## 🎯 Use Cases

### 1. **Private Authentication**
Prove you know a password without sending it over the network.

### 2. **Anonymous Voting**
Prove you're eligible to vote without revealing who you are.

### 3. **Range Proofs**
Prove your age is > 18 without revealing your exact age.

### 4. **Sudoku Solver**
Prove you solved a Sudoku without showing the solution.

### 5. **Private Transactions**
Prove a transaction is valid without revealing amounts (Zcash-style).

## 🔬 How It Works

### Schnorr Protocol (Simplest ZK Proof)

**Goal**: Prove you know `x` such that `g^x = h` without revealing `x`.

```
1. Prover picks random r, sends commitment: R = g^r
2. Verifier sends random challenge: c
3. Prover responds: s = r + c·x
4. Verifier checks: g^s ?= R · h^c
```

If check passes, verifier knows prover knows `x`, but never saw it!

### zk-SNARKs (Advanced)

**Succinct** — Tiny proof size (200 bytes)
**Non-interactive** — No back-and-forth needed
**ARgument of Knowledge** — Proves you know a witness

Used by Zcash, Ethereum rollups, etc.

## 🎨 Visual Studio

### Circuit Builder
```
┌─────────────────────────────────────┐
│  ZK Circuit: Password Verifier      │
├─────────────────────────────────────┤
│                                     │
│  [Secret Input: password]           │
│           ↓                         │
│    [ SHA256 Hash ]                  │
│           ↓                         │
│  [Public Output: hash]              │
│           ↓                         │
│    [ Compare to known hash ]        │
│           ↓                         │
│      [✓ Valid]                      │
└─────────────────────────────────────┘
```

### Proof Visualization
```
Generating proof...
├─ Witness computation      [████████] 100%
├─ Constraint generation    [████████] 100%  
├─ FFT computation          [████████] 100%
├─ Polynomial commitment    [████████] 100%
└─ Proof creation           [████████] 100%

✓ Proof generated (178 bytes)
✓ Verification key ready
```

## 📚 Built-in Examples

### 1. Sudoku Solver
```typescript
// Prove you solved it without showing solution
const solution = [[5,3,4,...], ...]
const proof = prover.proveSudoku(puzzle, solution)
```

### 2. Age Verification
```typescript
// Prove age > 18 without revealing exact age
const birthdate = "1990-05-15"
const proof = prover.proveAgeOver(birthdate, 18)
```

### 3. Private Set Membership
```typescript
// Prove you're in a whitelist without revealing which entry
const proof = prover.proveSetMembership(myID, whitelist)
```

### 4. Merkle Tree Proof
```typescript
// Prove you have a leaf without revealing which one
const proof = prover.proveMerkleInclusion(myLeaf, tree)
```

## 🧮 Math Behind It

### Discrete Log Problem
```
Given g and h, finding x such that g^x = h is hard.
But proving you know x without revealing it is possible!
```

### Elliptic Curve Pairing
```
e(aP, bQ) = e(P, Q)^(ab)
This lets us do "multiplication in the exponent"
```

### Polynomial Commitment
```
Commit to polynomial f(x), later prove f(a) = b
for any a without revealing f(x)
```

## 🛠️ Architecture

```
zk-studio/
├── src/
│   ├── protocols/
│   │   ├── schnorr.ts       # Simple sigma protocols
│   │   ├── groth16.ts       # zk-SNARK implementation
│   │   └── bulletproofs.ts  # Range proofs
│   ├── circuits/
│   │   ├── builder.ts       # Visual circuit builder
│   │   ├── compiler.ts      # Circuit → R1CS
│   │   └── optimizer.ts     # Constraint reduction
│   ├── crypto/
│   │   ├── elliptic.ts      # Curve operations
│   │   ├── polynomial.ts    # FFT, interpolation
│   │   └── pairing.ts       # Bilinear pairings
│   └── ui/
│       ├── studio.tsx       # React visual editor
│       └── visualizer.tsx   # Proof step-by-step
└── examples/
    ├── sudoku/
    ├── password/
    └── voting/
```

## 🔐 Security Notes

- **Sound**: A proof of a false statement fails (overwhelming probability)
- **Complete**: A true statement has a valid proof
- **Zero-Knowledge**: Verifier learns nothing except validity

## 📊 Performance

| Proof Type | Proof Size | Prove Time | Verify Time |
|------------|-----------|------------|-------------|
| Schnorr | 64 bytes | <1ms | <1ms |
| Bulletproofs | ~700 bytes | 200ms | 50ms |
| Groth16 | 192 bytes | 2s | 5ms |
| PLONK | 480 bytes | 5s | 20ms |

## 🌐 Real-World Usage

- **Zcash**: Private cryptocurrency
- **Tornado Cash**: Anonymous Ethereum transactions
- **zkSync / StarkWare**: Ethereum L2 rollups
- **Mina Protocol**: Succinct blockchain
- **Semaphore**: Anonymous signaling

## 🎓 Learning Path

1. **Start**: Schnorr protocol (simplest)
2. **Intermediate**: Bulletproofs (range proofs)
3. **Advanced**: Groth16 SNARKs
4. **Expert**: PLONK / FRI-based STARKs

## 🤝 Contributing

This is research-level cryptography. Contributions welcome!

## 📚 References

- [Zcash Protocol Spec](https://zips.z.cash/protocol/protocol.pdf)
- [zkSNARKs for Engineers](https://github.com/matter-labs/awesome-zero-knowledge-proofs)
- [Ben-Sasson et al. (2014)](https://eprint.iacr.org/2013/879)

## ⚠️ Disclaimer

Educational tool. Not audited for production use.

## 📄 License

MIT
