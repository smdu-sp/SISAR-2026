
export class RegistrarPreReuniaoDto {
  data_reuniao: Date | string;

  data_processo: Date | string;

  numero_reuniao: string;

  parecer_grupo?: string;

  nova_data_reuniao?: Date | string;

  justificativa_remarcacao?: string;

  /** true = registra a próxima reunião da instância (2ª a 4ª) em vez de editar a atual. */
  nova_reuniao?: boolean;
}
