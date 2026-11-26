/** @format */

import {
  ChevronRight,
  House,
  LucideProps,
  Users,
  FolderUp,
  Building2,
  Landmark,
  List,
  ChartSpline,
  FolderOpen,
  Tag,
  FileText,
  ClipboardList,
  Gavel,
  CalendarDays,
  LayoutDashboard,
  Newspaper,
  Mail,
  ShieldCheck,
} from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { buscarMeusRecursos } from "@/lib/recursos";
import { FASES_PROCESSO } from "@/lib/fases-processo";
import { contarFases } from "@/services/processos/query-functions/contar-fases";
import { auth } from "@/lib/auth/auth";
import { ForwardRefExoticComponent, RefAttributes } from "react";
import Link from "../link";

export async function NavMain() {
  interface IMenu {
    icone: ForwardRefExoticComponent<
      Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>
    >;
    titulo: string;
    url?: string;
    permissao?: string;
    recurso: string;
    subItens?: ISubMenu[];
  }

  interface ISubMenu {
    titulo: string;
    url: string;
    /** 2 = etapa dentro da fase anterior (recuada). */
    nivel?: 1 | 2;
    total?: number;
  }

  const menuUsuario: IMenu[] = [
    {
      icone: House,
      titulo: "Página Inicial",
      recurso: "painel_inicial",
      url: "/",
    },
    {
      icone: CalendarDays,
      titulo: "Agenda",
      recurso: "processos",
      url: "/agenda",
    },
    {
      icone: FolderOpen,
      titulo: "Processos",
      recurso: "processos",
      url: "/processos",
    },
    {
      icone: Newspaper,
      titulo: "Publicações",
      recurso: "processos",
      url: "/publicacoes",
    },
  ];

  const menuAdmin: IMenu[] = [
    {
      icone: Users,
      titulo: "Usuários",
      recurso: "usuarios",
      url: "/usuarios",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: FolderUp,
      titulo: "Importar",
      recurso: "importar",
      url: "/importar",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: Building2,
      titulo: "Unidades",
      recurso: "unidades",
      url: "/unidades",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: Landmark,
      titulo: "Subprefeitura",
      recurso: "subprefeituras",
      url: "/subprefeitura",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: List,
      titulo: "Prazos por alvará",
      recurso: "alvaras",
      url: "/alvara",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: Gavel,
      titulo: "Pareceres",
      recurso: "pareceres",
      url: "/parecer-admissibilidade",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: Tag,
      titulo: "Categorias",
      recurso: "categorias",
      url: "/categorias",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: FileText,
      titulo: "Motivos Inadmissão",
      recurso: "motivos_inadmissao",
      url: "/motivos-inadmissao",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: ClipboardList,
      titulo: "Pedidos",
      recurso: "pedidos",
      url: "/pedidos",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: ChartSpline,
      titulo: "Relatórios",
      recurso: "relatorios",
      url: "/relatorios",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: LayoutDashboard,
      titulo: "Dashboard Admissibilidade",
      recurso: "dashboard_admissibilidade",
      url: "/dashboard/admissibilidade",
      permissao: "usuario_buscar_tudo",
    },
    {
      icone: Mail,
      titulo: "Envio de relatórios",
      recurso: "envio_relatorios",
      url: "/envio-relatorios",
    },
    {
      icone: ShieldCheck,
      titulo: "Permissões",
      recurso: "permissoes",
      url: "/permissoes",
    },
  ];

  // Cada item só aparece se o perfil do usuário tiver o recurso (tela de permissões).
  const session = await auth();
  const [recursosResp, contagem] = await Promise.all([
    buscarMeusRecursos(session?.access_token),
    contarFases(session?.access_token),
  ]);
  const recursos = recursosResp ?? [];

  // Fases/etapas processuais com a lista completa de processos de cada uma.
  // Etapas (nível 2) sem processos ficam ocultas para não poluir o menu.
  const itemProcessos = menuUsuario.find((i) => i.url === "/processos");
  if (itemProcessos) {
    itemProcessos.subItens = [
      { titulo: "Todos os processos", url: "/processos?status=-1", nivel: 1 },
      ...FASES_PROCESSO.filter(
        (f) => f.nivel === 1 || !contagem || (contagem[f.chave] ?? 0) > 0,
      ).map((f) => ({
        titulo: f.titulo,
        url: `/processos?fase=${f.chave}`,
        nivel: f.nivel,
        total: contagem?.[f.chave],
      })),
    ];
  }

  const itensUsuario = menuUsuario.filter((i) => recursos.includes(i.recurso));
  const itensAdmin = menuAdmin.filter((i) => recursos.includes(i.recurso));

  function renderItem(item: IMenu) {
    if (!item.subItens) {
      return (
        <SidebarMenuItem key={item.titulo} className="z-50">
          <Link href={item.url || "#"}>
            {item.icone && <item.icone />}
            <span>{item.titulo}</span>
          </Link>
        </SidebarMenuItem>
      );
    }
    return (
      <Collapsible key={item.titulo} asChild className="group/collapsible">
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton tooltip={item.titulo}>
              {item.icone && <item.icone />}
              <span>{item.titulo}</span>
              <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.subItens.map((subItem) => (
                <SidebarMenuSubItem key={subItem.url}>
                  <Link
                    href={subItem.url}
                    className={subItem.nivel === 2 ? "pl-5 text-xs" : ""}
                  >
                    <span className="truncate">{subItem.titulo}</span>
                    {subItem.total != null && (
                      <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                        {subItem.total}
                      </span>
                    )}
                  </Link>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  return (
    <SidebarContent>
      <SidebarGroup className="space-y-2">
        {itensUsuario.length > 0 && (
          <>
            <SidebarGroupLabel>Geral</SidebarGroupLabel>
            <SidebarMenu>{itensUsuario.map(renderItem)}</SidebarMenu>
          </>
        )}
        {itensAdmin.length > 0 && (
          <>
            <SidebarGroupLabel>Administração</SidebarGroupLabel>
            <SidebarMenu>{itensAdmin.map(renderItem)}</SidebarMenu>
          </>
        )}
      </SidebarGroup>
    </SidebarContent>
  );
}
