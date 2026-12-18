"use client";

import { createPersistedStore } from "./store";

export interface Contact {
  id: string;
  name: string;
  phone: string;
}

export interface SafetyPlan {
  warning: string;
  calming: string;
  safeEnv: string;
  contacts: Contact[];
}

export const emptyPlan: SafetyPlan = { warning: "", calming: "", safeEnv: "", contacts: [] };

export const safetyStore = createPersistedStore<SafetyPlan>("IPAKSI.AI:safetyplan");

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
