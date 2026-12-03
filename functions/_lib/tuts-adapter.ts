/**
 * Adaptador desacoplado para a API da Tuts.
 *
 * ⚠️ O contrato real (endpoint, autenticação, payload, respostas, duplicidade,
 * idempotência) AINDA NÃO FOI RECEBIDO. Por isso o modo "live" falha de forma
 * segura (unavailable) até ser implementado com a documentação oficial.
 * Nada aqui inventa endpoint ou credencial.
 */
export type LeadInput = {
  nome: string;
  whatsapp: string; // só dígitos, validado
  cidade: string;
  tipo: string;
  /** Só quando tipo = "Outros". */
  tipoOutro?: string;
  estabelecimento: string;
  utm?: Record<string, string | undefined>;
};

export type AdapterResult = 'created' | 'duplicate' | 'failed' | 'timeout';

export interface TutsAdapter {
  createLead(input: LeadInput, signal: AbortSignal): Promise<AdapterResult>;
}

/** Mock para dev/teste. Gatilhos pelo nome do estabelecimento (dados fictícios). */
export const mockAdapter: TutsAdapter = {
  async createLead(input, signal) {
    const key = input.estabelecimento.toLowerCase();
    if (key.includes('teste timeout')) {
      await new Promise((resolve, reject) => {
        const t = setTimeout(resolve, 60_000);
        signal.addEventListener('abort', () => {
          clearTimeout(t);
          reject(new DOMException('aborted', 'AbortError'));
        });
      });
    }
    if (key.includes('teste duplicado')) return 'duplicate';
    if (key.includes('teste falha')) return 'failed';
    await new Promise((r) => setTimeout(r, 400));
    return 'created';
  },
};

export type LiveConfig = { url?: string; token?: string };

/** Placeholder do modo real: recusa com segurança enquanto o contrato não existir. */
export function liveAdapter(cfg: LiveConfig): TutsAdapter {
  return {
    async createLead() {
      if (!cfg.url || !cfg.token) return 'failed';
      // TODO(contrato Tuts): implementar com destino fixo HTTPS, redirect: 'manual',
      // timeout, payload mínimo e mapeamento de duplicidade, conforme a documentação.
      return 'failed';
    },
  };
}
