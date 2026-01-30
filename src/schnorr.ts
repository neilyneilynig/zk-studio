/**
 * Schnorr Zero-Knowledge Proof Protocol
 * Simplest ZK proof - prove knowledge of discrete log
 */

import * as crypto from 'crypto'

// Use a safe prime group for demo (in production use elliptic curves)
const P = BigInt('0xFFFFFFFFFFFFFFFFC90FDAA22168C234C4C6628B80DC1CD129024E088A67CC74020BBEA63B139B22514A08798E3404DDEF9519B3CD3A431B302B0A6DF25F14374FE1356D6D51C245E485B576625E7EC6F44C42E9A637ED6B0BFF5CB6F406B7EDEE386BFB5A899FA5AE9F24117C4B1FE649286651ECE45B3DC2007CB8A163BF0598DA48361C55D39A69163FA8FD24CF5F83655D23DCA3AD961C62F356208552BB9ED529077096966D670C354E4ABC9804F1746C08CA18217C32905E462E36CE3BE39E772C180E86039B2783A2EC07A28FB5C55DF06F4C52C9DE2BCBF6955817183995497CEA956AE515D2261898FA051015728E5A8AACAA68FFFFFFFFFFFFFFFF')
const G = BigInt(2)

export class SchnorrProver {
    private x: bigint  // Secret (discrete log)
    private h: bigint  // Public value: h = g^x mod p
    
    constructor(secret?: bigint) {
        if (secret) {
            this.x = secret
        } else {
            // Generate random secret
            this.x = this.randomBigInt(256)
        }
        this.h = this.modPow(G, this.x, P)
    }
    
    /**
     * Step 1: Generate commitment
     */
    generateCommitment(): { commitment: bigint, r: bigint } {
        // Pick random r
        const r = this.randomBigInt(256)
        
        // Compute R = g^r mod p
        const commitment = this.modPow(G, r, P)
        
        return { commitment, r }
    }
    
    /**
     * Step 3: Respond to challenge
     */
    respond(challenge: bigint, r: bigint): bigint {
        // s = r + c·x mod (p-1)
        const s = (r + challenge * this.x) % (P - BigInt(1))
        return s
    }
    
    /**
     * Get public value (h = g^x)
     */
    getPublicValue(): bigint {
        return this.h
    }
    
    /**
     * Non-interactive version (Fiat-Shamir heuristic)
     */
    proveNonInteractive(): { proof: { commitment: bigint, response: bigint }, publicValue: bigint } {
        const { commitment, r } = this.generateCommitment()
        
        // Generate challenge via hash (Fiat-Shamir)
        const challenge = this.hashToChallenge(this.h, commitment)
        
        const response = this.respond(challenge, r)
        
        return {
            proof: { commitment, response },
            publicValue: this.h
        }
    }
    
    // Helper methods
    private randomBigInt(bits: number): bigint {
        const bytes = Math.ceil(bits / 8)
        const buffer = crypto.randomBytes(bytes)
        return BigInt('0x' + buffer.toString('hex'))
    }
    
    private modPow(base: bigint, exp: bigint, mod: bigint): bigint {
        let result = BigInt(1)
        base = base % mod
        
        while (exp > 0) {
            if (exp % BigInt(2) === BigInt(1)) {
                result = (result * base) % mod
            }
            exp = exp / BigInt(2)
            base = (base * base) % mod
        }
        
        return result
    }
    
    private hashToChallenge(h: bigint, commitment: bigint): bigint {
        const hash = crypto.createHash('sha256')
        hash.update(h.toString())
        hash.update(commitment.toString())
        return BigInt('0x' + hash.digest('hex')) % (P - BigInt(1))
    }
}

export class SchnorrVerifier {
    /**
     * Verify non-interactive proof
     */
    verify(proof: { commitment: bigint, response: bigint }, publicValue: bigint): boolean {
        const { commitment, response } = proof
        
        // Recompute challenge
        const challenge = this.hashToChallenge(publicValue, commitment)
        
        // Check: g^s ?= R · h^c
        const left = this.modPow(G, response, P)
        const right = (commitment * this.modPow(publicValue, challenge, P)) % P
        
        return left === right
    }
    
    /**
     * Interactive verification
     */
    verifyInteractive(
        commitment: bigint,
        response: bigint,
        challenge: bigint,
        publicValue: bigint
    ): boolean {
        // Check: g^s ?= R · h^c
        const left = this.modPow(G, response, P)
        const right = (commitment * this.modPow(publicValue, challenge, P)) % P
        
        return left === right
    }
    
    // Helper methods
    private modPow(base: bigint, exp: bigint, mod: bigint): bigint {
        let result = BigInt(1)
        base = base % mod
        
        while (exp > 0) {
            if (exp % BigInt(2) === BigInt(1)) {
                result = (result * base) % mod
            }
            exp = exp / BigInt(2)
            base = (base * base) % mod
        }
        
        return result
    }
    
    private hashToChallenge(h: bigint, commitment: bigint): bigint {
        const hash = crypto.createHash('sha256')
        hash.update(h.toString())
        hash.update(commitment.toString())
        return BigInt('0x' + hash.digest('hex')) % (P - BigInt(1))
    }
}

// Example usage
export function demo() {
    console.log('🔐 Schnorr Zero-Knowledge Proof Demo\n')
    
    // Prover has a secret
    const prover = new SchnorrProver()
    const publicValue = prover.getPublicValue()
    
    console.log('Prover knows secret x')
    console.log(`Public value h = g^x: ${publicValue.toString().slice(0, 20)}...`)
    console.log()
    
    // Non-interactive proof
    const { proof } = prover.proveNonInteractive()
    
    console.log('Proof generated:')
    console.log(`  Commitment R: ${proof.commitment.toString().slice(0, 20)}...`)
    console.log(`  Response s: ${proof.response.toString().slice(0, 20)}...`)
    console.log()
    
    // Verifier checks
    const verifier = new SchnorrVerifier()
    const isValid = verifier.verify(proof, publicValue)
    
    console.log(`Verification: ${isValid ? '✓ VALID' : '✗ INVALID'}`)
    console.log()
    console.log('The verifier learned that the prover knows x,')
    console.log('but did NOT learn what x is!')
}
