"use client";

import { PracticeSession } from "@/lib/schemas";
import { createKeyedSessionStorage } from "@/lib/keyedSessionStorage";

const store = createKeyedSessionStorage<PracticeSession>("interview-session-");

export const saveSession = store.save;
export const loadSession = store.load;
