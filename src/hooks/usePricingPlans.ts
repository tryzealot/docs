import { useCallback, useEffect, useState } from "react";
import { initGateway } from "@site/src/lib/gateway";
import { getGatewayURL } from "@site/src/lib/config";
import { findFeaturedPlan } from "@site/src/lib/pricing";
import type { GatewayPlan } from "@site/src/types";

export interface PricingPlansState {
  /** All active plans in this environment's catalog. */
  plans: GatewayPlan[];
  /** The featured plan, once the gateway responded with one. */
  plan: GatewayPlan | undefined;
  loading: boolean;
  /** True when the catalog could not be read; the page then shows no price. */
  failed: boolean;
  retry: () => void;
}

/**
 * Read the priced plan from the gateway instead of a committed copy.
 *
 * Failure is deliberately closed: a plan is either current or absent, never a
 * stale hardcoded amount, because a wrong price is worse than a blank one.
 */
export function usePricingPlans(): PricingPlansState {
  const [plans, setPlans] = useState<GatewayPlan[]>([]);
  const [plan, setPlan] = useState<GatewayPlan | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFailed(false);

    const load = async () => {
      try {
        const client = initGateway(getGatewayURL());
        const response = await client.pricing();
        if (cancelled) return;

        const activePlans = response.plans ?? [];
        setPlans(activePlans);
        const featured = findFeaturedPlan(activePlans);
        if (!featured) {
          console.error(
            "Gateway pricing response has no featured plan; the pricing page will show no price.",
          );
          setPlans([]);
          setPlan(undefined);
          setFailed(true);
          return;
        }

        setPlan(featured);
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load gateway pricing:", error);
        setPlans([]);
        setPlan(undefined);
        setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { plans, plan, loading, failed, retry };
}
