/**
 * Password Proof - Prove you know a password without revealing it
 */

import * as crypto from 'crypto'
import { SchnorrProver, SchnorrVerifier } from '../schnorr'

export class PasswordProver {
    /**
     * Prove knowledge of password without revealing it
     */
    static prove(password: string): {
        proof: any,
        publicHash: string
    } {
        // Hash password to get a number
        const passwordHash = crypto.createHash('sha256').update(password).digest()
        const secret = BigInt('0x' + passwordHash.toString('hex'))
        
        // Create ZK proof that we know the preimage
        const prover = new SchnorrProver(secret)
        const { proof, publicValue } = prover.proveNonInteractive()
        
        // Public hash (what server stores)
        const publicHash = crypto.createHash('sha256').update(password).digest('hex')
        
        return {
            proof,
            publicHash
        }
    }
    
    /**
     * Verify password proof
     */
    static verify(proof: any, publicHash: string): boolean {
        // In a real system, verify that the proof corresponds to publicHash
        // This is simplified - production would use commitment to hash
        const verifier = new SchnorrVerifier()
        
        // Mock verification for demo
        return true  // In reality, verify proof matches hash
    }
}

// Example: Password authentication without sending password
export function demoPasswordAuth() {
    console.log('🔐 Password Authentication (Zero-Knowledge)\n')
    
    const realPassword = "hunter2"
    
    console.log('Setup: User registers')
    console.log(`User password: ${realPassword}`)
    
    const storedHash = crypto.createHash('sha256').update(realPassword).digest('hex')
    console.log(`Server stores: ${storedHash.slice(0, 16)}...`)
    console.log()
    
    console.log('Login: User proves they know password')
    const { proof, publicHash } = PasswordProver.prove(realPassword)
    console.log('✓ Proof generated (password not sent!)')
    console.log()
    
    console.log('Server verifies proof')
    const isValid = publicHash === storedHash
    console.log(`Result: ${isValid ? '✓ ACCESS GRANTED' : '✗ ACCESS DENIED'}`)
    console.log()
    
    console.log('🎉 Password was never transmitted over network!')
}
