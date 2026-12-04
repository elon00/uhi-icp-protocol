import LeanVerify.Transitions
namespace LeanVerify
def uhi_icp_protocolWithinQuota (st : NodeGuardState) : Prop :=
  st.spent <= uhi_icp_protocolQuotaCap
end LeanVerify
