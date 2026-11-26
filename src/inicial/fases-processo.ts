import { Prisma } from '@prisma/client';

/**
 * Fases/etapas processuais usadas no menu lateral e no filtro `fase` da
 * listagem de processos. A chave é o valor do parâmetro de URL; o `where` é o
 * filtro Prisma correspondente sobre `Inicial`.
 *
 * Status do processo (`Inicial.status`): 0 = admissibilidade, 1 = via
 * ordinária, 2 = em análise, 3 = deferido, 4 = indeferido.
 * Substatus da análise: 1 = comunique-se, 2 = aguardando recurso,
 * 3 = pré-reunião GRAPROEM.
 */
export const FASES_PROCESSO = {
  admissibilidade: { status: 0 },
  reconsideracao: { admissibilidade: { status: 3 } },
  analise: { status: 2 },
  'analise-1': { status: 2, etapa_analise: 1 },
  'analise-2': { status: 2, etapa_analise: 2 },
  'analise-3': { status: 2, etapa_analise: 3 },
  'comunique-se': { status: 2, substatus_analise: 1 },
  'aguardando-recurso': { status: 2, substatus_analise: 2 },
  'pre-reuniao': { status: 2, substatus_analise: 3 },
  'via-ordinaria': { status: 1 },
  deferido: { status: 3 },
  indeferido: { status: 4 },
} satisfies Record<string, Prisma.InicialWhereInput>;

export type FaseProcesso = keyof typeof FASES_PROCESSO;

export function whereFase(fase?: string | null): Prisma.InicialWhereInput | null {
  if (!fase) return null;
  return (FASES_PROCESSO as Record<string, Prisma.InicialWhereInput>)[fase] ?? null;
}
