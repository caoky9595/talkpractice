"use client";

import { IeltsSession } from "@/lib/ielts/schemas";
import { createKeyedSessionStorage } from "@/lib/keyedSessionStorage";

const store = createKeyedSessionStorage<IeltsSession>("ielts-session-");

export const saveIeltsSession = store.save;
export const loadIeltsSession = store.load;
