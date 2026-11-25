import { AnaliseService } from '../analise.service';

/** Várias reuniões GRAPROEM por instância (1ª a 4ª). */
describe('AnaliseService — reuniões por instância', () => {
  const reuniao = (ordem: number, numero: string | null = `0${ordem}/2026`) => ({
    id: `r${ordem}`,
    inicial_id: 1,
    instancia: 1,
    ordem,
    data_reuniao: new Date('2026-06-01T12:00:00Z'),
    data_processo: new Date('2026-06-01T12:00:00Z'),
    numero_reuniao: numero,
  });

  function montar(reunioes: ReturnType<typeof reuniao>[]) {
    const prisma = {
      inicial: {
        findUnique: jest.fn().mockResolvedValue({
          id: 1,
          status: 2,
          tipo_processo: 2,
          etapa_analise: 1,
          substatus_analise: 0,
          decisoes: [],
          comunique_ses: [],
          suspensoes_prazo: [],
          reunioes,
        }),
        update: jest.fn(),
      },
      reuniao_Processo: { upsert: jest.fn().mockImplementation(({ create }) => create) },
    };
    return { prisma, service: new AnaliseService(prisma as never) };
  }

  const dto = {
    data_reuniao: '2026-06-15',
    data_processo: '2026-06-15',
    numero_reuniao: '07/2026',
  };

  it('sem nova_reuniao, edita a reunião atual (maior ordem)', async () => {
    const { prisma, service } = montar([reuniao(1), reuniao(2)]);
    await service.registrarPreReuniao(1, dto);
    expect(prisma.reuniao_Processo.upsert.mock.calls[0][0].where).toEqual({
      inicial_id_instancia_ordem: { inicial_id: 1, instancia: 1, ordem: 2 },
    });
  });

  it('com nova_reuniao, cria a próxima ordem da instância', async () => {
    const { prisma, service } = montar([reuniao(1)]);
    await service.registrarPreReuniao(1, { ...dto, nova_reuniao: true });
    expect(prisma.reuniao_Processo.upsert.mock.calls[0][0].create).toMatchObject({
      instancia: 1,
      ordem: 2,
      numero_reuniao: '07/2026',
    });
  });

  it('não cria nova reunião se a atual está incompleta', async () => {
    const { service } = montar([reuniao(1, null)]);
    await expect(
      service.registrarPreReuniao(1, { ...dto, nova_reuniao: true }),
    ).rejects.toThrow(/reunião atual/);
  });

  it('limita a 4 reuniões por instância', async () => {
    const { service } = montar([reuniao(1), reuniao(2), reuniao(3), reuniao(4)]);
    await expect(
      service.registrarPreReuniao(1, { ...dto, nova_reuniao: true }),
    ).rejects.toThrow(/Limite de 4/);
  });
});
