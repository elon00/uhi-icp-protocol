-- Grounded in uhi-icp-protocol (src/conway_engine/main.mo, src/distribution_engine/main.mo, src/identity_registry/main.mo, src/pqc_layer/main.mo)
namespace LeanVerify
def uhi_icp_protocolQuotaCap : Nat := 10000
def uhi_icp_protocolEpochUnit : Nat := 100000
inductive UhiIcpProtocolStatus where
  | verified | missingSignature | replayRejected | quotaExceeded
  deriving Repr, DecidableEq
end LeanVerify
