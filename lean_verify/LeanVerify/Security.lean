import LeanVerify.Invariants
namespace LeanVerify
theorem uhi_icp_protocol_paused_fail_closed (st : NodeGuardState) (n c : Nat) (sig : Bool)
    (hP : st.paused = true) : uhi_icp_protocolExecute st n c sig = none := by
  simp [uhi_icp_protocolExecute, hP]

theorem uhi_icp_protocol_bad_sig_fail_closed (st : NodeGuardState) (n c : Nat) :
    uhi_icp_protocolExecute st n c false = none := by
  simp [uhi_icp_protocolExecute]

theorem uhi_icp_protocol_replay_rejected (st : NodeGuardState) (n c : Nat) (sig : Bool)
    (hSeen : st.usedNonces.contains n = true) : uhi_icp_protocolExecute st n c sig = none := by
  unfold uhi_icp_protocolExecute
  rw [hSeen]
  simp
end LeanVerify
