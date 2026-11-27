import { handleLead, type Env } from '../_lib/handler';

// Apenas POST. Qualquer outro método recebe 405 (ver handler).
export const onRequest: PagesFunction<Env> = async (ctx) => handleLead(ctx.request, ctx.env);
