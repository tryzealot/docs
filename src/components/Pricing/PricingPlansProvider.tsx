import { createContext, useContext, type ReactNode } from "react";
import {
  usePricingPlans,
  type PricingPlansState,
} from "@site/src/hooks/usePricingPlans";

const PricingPlansContext = createContext<PricingPlansState | null>(null);

/**
 * Fetch the gateway catalog once for the whole pricing page. The price cards,
 * the hero copy and the FAQ all need the same storefront availability, and
 * three consumers each fetching `/pricing` would be three requests for one
 * answer.
 */
export function PricingPlansProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const state = usePricingPlans();
  return (
    <PricingPlansContext.Provider value={state}>
      {children}
    </PricingPlansContext.Provider>
  );
}

export function usePricingPlansContext(): PricingPlansState {
  const state = useContext(PricingPlansContext);
  if (!state) {
    throw new Error(
      "usePricingPlansContext must be used inside PricingPlansProvider",
    );
  }
  return state;
}
