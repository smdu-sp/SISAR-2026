/** @format */

/** Quantidade de processos por fase/etapa (chave → total), para o menu lateral. */
export async function contarFases(
	access_token?: string,
): Promise<Record<string, number> | null> {
	if (!access_token) return null;
	try {
		const response = await fetch(
			`${process.env.NEXT_PUBLIC_API_URL}inicial/contagem-fases`,
			{
				headers: { Authorization: `Bearer ${access_token}` },
				next: { tags: ['processos'], revalidate: 60 },
			},
		);
		if (!response.ok) return null;
		return (await response.json()) as Record<string, number>;
	} catch {
		return null;
	}
}
