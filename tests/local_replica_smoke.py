#!/usr/bin/env python3
"""Zero-cycle local dfx replica smoke harness for fail-closed UHI canisters.

Strictly honest: exits non-zero (BLOCKED) if `dfx` is not installed or no local
replica is running. Never substitutes mock or simulated results.
"""
from __future__ import annotations

import shutil
import subprocess
import sys


def run_dfx(args: list[str]) -> subprocess.CompletedProcess[str]:
    return subprocess.run(["dfx", *args], capture_output=True, text=True, check=False)


def main() -> int:
    if shutil.which("dfx") is None:
        print("BLOCKED: dfx CLI is not installed on this host (0 cycles spent).")
        return 2

    ping = run_dfx(["ping"])
    if ping.returncode != 0:
        print("BLOCKED: no running local dfx replica detected. Start one with: dfx start --background --clean")
        return 2

    # Query read-only canister stats and verify fail-closed stubs reject unsafe calls.
    checks = [
        (["canister", "call", "pqc_layer", "verify_quantum_signature",
          '(record { public_key = "0000000000000000000000000000000000"; signature_or_ciphertext = "0000000000000000000000000000000000"; message_hash = "0000000000000000"; algorithm = variant { MlDsa65 } })'],
         "is_valid = false"),
        (["canister", "call", "pqc_layer", "generate_lattice_commitment", '("probe")'],
         "DISABLED:"),
        (["canister", "call", "x402_bazaar", "execute_402_payment", "(0)"],
         "DISABLED:"),
        (["canister", "call", "treasury", "deposit_ai_revenue", '(100, "test", "probe")'],
         "DISABLED:"),
    ]

    failed = 0
    for cmd, expected in checks:
        res = run_dfx(cmd)
        combined = (res.stdout or "") + (res.stderr or "")
        if res.returncode == 0 and expected in combined:
            print(f"PASS: {' '.join(cmd[:4])} returned expected fail-closed response")
        else:
            print(f"FAIL: {' '.join(cmd[:4])} rc={res.returncode} out={combined.strip()[:200]}")
            failed += 1

    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
