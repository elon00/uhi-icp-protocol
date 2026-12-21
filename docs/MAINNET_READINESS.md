# Mainnet Readiness Checklist (UHI ICP Protocol)

Status: **BLOCKED (0 cycles spent)** — enforced by `scripts/reality_gate.py`.

All financial and cryptographic canisters intentionally **fail closed** until every item below is genuinely implemented, tested, and independently audited:

1. **Audited Post-Quantum Verification (`src/pqc_layer/main.mo`)**
   - Current state: `verify_quantum_signature` returns `is_valid = false` and `generate_lattice_commitment` returns `"DISABLED: ..."`.
   - Required: Integrate an audited in-canister ML-KEM-768 / ML-DSA-65 verifier validated against official NIST ACVP/KAT vectors and benchmarked for ICP instruction limits.
2. **Real ICRC-1 / ICRC-2 Settlement (`src/x402_bazaar/main.mo`, `src/treasury/main.mo`)**
   - Current state: Standard Candid/Motoko interfaces are defined in `src/icrc_types.mo`; live payment, deposit, and disbursement endpoints remain disabled (`#Err("DISABLED: ...")`).
   - Required: Configure verified ledger canister principal, implement atomic transfer + tax split + idempotent replay protection + upgrade-safe `stable` storage (replacing `transient` state), and verify rollback/error handling.
3. **Real Canister Execution Integration Tests**
   - Current state: `tests/local_replica_smoke.py` provides a zero-cycle local `dfx` fail-closed smoke harness.
   - Required: Add end-to-end PocketIC or local replica tests covering real ledger settlement, insufficient balance/allowance errors, duplicate replay rejection, and canister upgrades (`tests/real_canister_integration.py` or `tests/pocketic_integration.py`).
4. **Deployment Manifest & Operations**
   - Required: Commit auditable `MAINNET_CANISTERS.json` with verified Wasm hashes, controller multisig/NNS governance configuration, monitoring, and rollback procedures.
5. **External Sign-Offs**
   - Required: Independent third-party cryptography and smart-contract security audits, legal/regulatory compliance review, and funded mainnet cycles wallet.
