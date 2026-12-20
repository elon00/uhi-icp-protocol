import Principal "mo:base/Principal";
import Nat "mo:base/Nat";
import Nat64 "mo:base/Nat64";
import Time "mo:base/Time";
import Text "mo:base/Text";
import Buffer "mo:base/Buffer";
import Iter "mo:base/Iter";
import Option "mo:base/Option";

shared ({ caller = initializer }) persistent actor class Treasury() = this {

  public type DepositRecord = {
    sender : Principal;
    amount : Nat;
    source_type : Text;
    timestamp : Nat64;
    memo : Text;
  };

  public type TreasuryStats = {
    total_pooled : Nat;
    total_disbursed : Nat;
    current_balance : Nat;
    total_tax_from_x402 : Nat;
    total_deposits_count : Nat;
  };

  private transient var admin : Principal = initializer;
  private transient var distribution_engine : ?Principal = null;

  private transient var total_pooled : Nat = 0; // No unverified seed funding
  private transient var total_disbursed : Nat = 0;
  private transient var current_balance : Nat = 0;
  private transient var total_tax_from_x402 : Nat = 0;

  private transient let deposits = Buffer.Buffer<DepositRecord>(100);

  public shared ({ caller }) func set_distribution_engine(engine : Principal) : async { #Ok : Bool; #Err : Text } {
    if (caller != admin) {
      return #Err("Unauthorized: Only admin can set distribution engine");
    };
    distribution_engine := ?engine;
    #Ok(true)
  };

  public shared ({ caller }) func deposit_ai_revenue(
    amount : Nat,
    source_type : Text,
    memo : Text
  ) : async { #Ok : Nat; #Err : Text } {
    #Err("DISABLED: no verified ICRC ledger transfer proof; accounting-only deposits are unsafe")
  };

  public shared ({ caller }) func disburse_to_distribution(
    recipient : Principal,
    amount : Nat
  ) : async { #Ok : Nat; #Err : Text } {
    #Err("DISABLED: no ICRC ledger disbursement or block proof is implemented")
  };

  public query func get_treasury_stats() : async TreasuryStats {
    {
      total_pooled = total_pooled;
      total_disbursed = total_disbursed;
      current_balance = current_balance;
      total_tax_from_x402 = total_tax_from_x402;
      total_deposits_count = deposits.size();
    }
  };

  public query func get_recent_deposits(limit : Nat) : async [DepositRecord] {
    let size = deposits.size();
    let count = if (limit > size) size else limit;
    let result = Buffer.Buffer<DepositRecord>(count);
    var i = size;
    while (i > 0 and result.size() < count) {
      i -= 1;
      result.add(deposits.get(i));
    };
    result.toArray()
  };
};
