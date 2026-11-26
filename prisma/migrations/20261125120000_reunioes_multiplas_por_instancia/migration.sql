-- Permite várias reuniões GRAPROEM por instância (1ª a 4ª), identificadas
-- por `ordem`. As reuniões existentes passam a ser a 1ª da sua instância.

ALTER TABLE `reuniao_processos` ADD COLUMN `ordem` INTEGER NOT NULL DEFAULT 1;

-- O índice único antigo é usado pela FK de inicial_id: solta a FK, troca o
-- índice e recria a FK.
ALTER TABLE `reuniao_processos` DROP FOREIGN KEY `reuniao_processos_inicial_id_fkey`;
DROP INDEX `reuniao_processos_inicial_id_instancia_key` ON `reuniao_processos`;
CREATE UNIQUE INDEX `reuniao_processos_inicial_id_instancia_ordem_key` ON `reuniao_processos`(`inicial_id`, `instancia`, `ordem`);
ALTER TABLE `reuniao_processos` ADD CONSTRAINT `reuniao_processos_inicial_id_fkey` FOREIGN KEY (`inicial_id`) REFERENCES `iniciais`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
