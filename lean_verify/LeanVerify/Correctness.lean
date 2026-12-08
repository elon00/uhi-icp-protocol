import LeanVerify.Security
namespace LeanVerify
theorem uhi_icp_protocol_exec_preserves_quota (st st' : NodeGuardState) (n c : Nat) (sig : Bool)
    (hOk : uhi_icp_protocolExecute st n c sig = some st') :
    uhi_icp_protocolWithinQuota st' ∧ st'.spent = st.spent + c := by
  unfold uhi_icp_protocolExecute at hOk
  split at hOk
  · contradiction
  · rename_i hCond
    simp only [Bool.or_eq_true, Bool.not_eq_true', decide_eq_true_eq, not_or] at hCond
    injection hOk with hEq
    subst hEq
    exact ⟨Nat.le_of_not_lt hCond.2, rfl⟩
end LeanVerify
