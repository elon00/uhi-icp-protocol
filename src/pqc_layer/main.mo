import Nat "mo:base/Nat";
import Nat64 "mo:base/Nat64";
import Time "mo:base/Time";

shared persistent actor class PqcLayer() = this {

  public type PqcAlgorithm = {
    #MlKem768; // NIST FIPS 203
    #MlDsa65;  // NIST FIPS 204
  };

  public type PqcVerificationResult = {
    is_valid : Bool;
    algorithm : Text;
    security_level_bits : Nat;
    lattice_dimension : Nat;
    timestamp : Nat64;
  };

  public type QuantumProof = {
    public_key : Text;
    signature_or_ciphertext : Text;
    message_hash : Text;
    algorithm : PqcAlgorithm;
  };

  // Fail closed: length checks are NOT cryptographic verification.
  // Keep disabled until an audited in-canister ML-KEM-768 / ML-DSA-65
  // verifier (with NIST KAT vectors) is integrated and independently reviewed.
  public shared func verify_quantum_signature(_proof : QuantumProof) : async PqcVerificationResult {
    let now = Nat64.fromIntWrap(Time.now());
    {
      is_valid = false;
      algorithm = "DISABLED: unimplemented real ML-KEM-768 / ML-DSA-65 verification";
      security_level_bits = 0;
      lattice_dimension = 0;
      timestamp = now;
    }
  };

  public query func generate_lattice_commitment(_preimage : Text) : async Text {
    "DISABLED: unimplemented cryptographic commitment (no fake verification tags)"
  };

  public query func get_security_parameters(algo : PqcAlgorithm) : async {
    name : Text;
    security_bits : Nat;
    key_size_bytes : Nat;
  } {
    switch (algo) {
      case (#MlKem768) {
        { name = "ML-KEM-768"; security_bits = 192; key_size_bytes = 1184 }
      };
      case (#MlDsa65) {
        { name = "ML-DSA-65"; security_bits = 192; key_size_bytes = 1952 }
      };
    }
  };
};
