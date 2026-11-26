/** @format */

/**
 * Fases/etapas processuais do menu lateral. As chaves espelham
 * `src/inicial/fases-processo.ts` (filtro `fase` de `inicial/buscar-tudo`).
 * `nivel: 2` = etapa dentro da fase anterior (exibida recuada).
 */
export interface IFaseProcesso {
	chave: string;
	titulo: string;
	nivel: 1 | 2;
}

export const FASES_PROCESSO: IFaseProcesso[] = [
	{ chave: 'admissibilidade', titulo: 'Admissibilidade', nivel: 1 },
	{ chave: 'reconsideracao', titulo: 'Reconsideração', nivel: 2 },
	{ chave: 'analise', titulo: 'Em análise', nivel: 1 },
	{ chave: 'analise-1', titulo: '1ª análise', nivel: 2 },
	{ chave: 'analise-2', titulo: '2ª análise', nivel: 2 },
	{ chave: 'analise-3', titulo: '3ª análise', nivel: 2 },
	{ chave: 'comunique-se', titulo: 'Comunique-se', nivel: 2 },
	{ chave: 'aguardando-recurso', titulo: 'Aguardando recurso', nivel: 2 },
	{ chave: 'pre-reuniao', titulo: 'Pré-reunião GRAPROEM', nivel: 2 },
	{ chave: 'via-ordinaria', titulo: 'Via Ordinária', nivel: 1 },
	{ chave: 'deferido', titulo: 'Deferido', nivel: 1 },
	{ chave: 'indeferido', titulo: 'Indeferido', nivel: 1 },
];

export function tituloFase(chave?: string | null): string | null {
	if (!chave) return null;
	return FASES_PROCESSO.find((f) => f.chave === chave)?.titulo ?? null;
}
