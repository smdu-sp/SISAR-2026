import * as ExcelJS from 'exceljs';
import path from 'node:path';
import { ImportadorPlanilha } from './importador-planilha';

type Linha = Record<string, string>;
type Bloco = { ordem: number; campos: Linha };

/** Acesso aos leitores internos do importador (sem tocar no banco). */
function leitores() {
  const imp = new ImportadorPlanilha({} as never) as unknown as {
    lerBlocos(ws: ExcelJS.Worksheet): Map<string, Linha[]>;
    reunioesDoBloco(bloco: Linha): Bloco[];
  };
  return {
    lerBlocos: imp.lerBlocos.bind(imp),
    reunioesDoBloco: imp.reunioesDoBloco.bind(imp),
  };
}

function aba(linhas: (string | number | null)[][]): ExcelJS.Worksheet {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Reunioes');
  linhas.forEach((l) => ws.addRow(l));
  return ws;
}

describe('Importação — aba Reunioes com várias reuniões por instância', () => {
  const { lerBlocos, reunioesDoBloco } = leitores();

  it('separa as reuniões de cada instância pelo sufixo da coluna', () => {
    const ws = aba([
      ['sei *', 'instancia *', 'data_reuniao_1 *', 'data_processo_1 *', 'numero_reuniao_1',
        'data_reuniao_2 *', 'data_processo_2 *', 'numero_reuniao_2',
        'instancia *', 'data_reuniao_1 *', 'data_processo_1 *', 'numero_reuniao_1'],
      ['6068.2024/0001234-5', 1, '01/06/2024', '01/06/2024', '05/2024', '15/06/2024', '15/06/2024', '06/2024',
        2, '01/08/2024', '01/08/2024', '09/2024'],
    ]);
    const blocos = [...lerBlocos(ws).values()][0];
    expect(blocos).toHaveLength(2);

    const inst1 = reunioesDoBloco(blocos[0]);
    expect(inst1.map((r) => r.ordem)).toEqual([1, 2]);
    expect(inst1[1].campos['numero_reuniao']).toBe('06/2024');

    const inst2 = reunioesDoBloco(blocos[1]);
    expect(inst2).toHaveLength(1);
    expect(inst2[0].campos['data_reuniao']).toBe('01/08/2024');
  });

  it('modelo antigo (colunas sem sufixo) vira a 1ª reunião', () => {
    const r = reunioesDoBloco({ instancia: '1', data_reuniao: '01/06/2024', data_processo: '01/06/2024' });
    expect(r).toEqual([
      { ordem: 1, campos: { data_reuniao: '01/06/2024', data_processo: '01/06/2024' } },
    ]);
  });

  it('rejeita reunião além da 4ª', () => {
    expect(() => reunioesDoBloco({ instancia: '1', data_reuniao_5: '01/06/2024' })).toThrow(
      /limite de 4 reuniões/,
    );
  });

  it('o modelo publicado traz 4 reuniões por bloco e o exemplo com 2 reuniões', async () => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile(path.join(process.cwd(), 'public', 'modelo-importacao-processos.xlsx'));
    const ws = wb.getWorksheet('Reunioes')!;
    const [bloco1] = [...lerBlocos(ws).values()][0];
    const reunioes = reunioesDoBloco(bloco1);
    expect(reunioes.map((r) => r.ordem)).toEqual([1, 2, 3, 4]);
    const preenchidas = reunioes.filter((r) => r.campos['data_reuniao']);
    expect(preenchidas.map((r) => r.campos['numero_reuniao'])).toEqual(['05/2024', '06/2024']);
  });
});
