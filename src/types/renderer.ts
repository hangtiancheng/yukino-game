import type { z } from "zod";
import type { gameRendererKindSchema } from "@/schema/renderer";

export type GameRendererKind = z.infer<typeof gameRendererKindSchema>;
