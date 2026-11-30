import { useMemo, useState, type ReactNode } from "react";
import {
  Alert,
  Box,
  Chip,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  ThemeProvider,
  Typography,
  createTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";

/* -------------------------------------------------------------------------- */
/*  Tipos                                                                     */
/* -------------------------------------------------------------------------- */

type Item = { text: string; children?: Item[] };

type ChecklistStep = {
  id: string;
  title: string;
  items?: Item[];
  note?: string;
};

type CodeRow = {
  code: string;
  /** Significado em português. */
  description: string;
  /** Texto original em inglês (também entra na busca). */
  en: string;
  /** Códigos que estavam circulados no papel (os mais usados). */
  highlight?: boolean;
};

type CodeGroup = { title: string; rows: CodeRow[] };

type TrainingModule = {
  title: string;
  duration?: string;
  remarks?: string;
  items: Item[];
};

const row = (
  code: string,
  description: string,
  en: string,
  highlight = false,
): CodeRow => ({ code, description, en, highlight });

/* -------------------------------------------------------------------------- */
/*  Dados – Checklist de Ramp Clearance                                       */
/*  Fonte: Finnair Altéa FM Ramp Clearance Checklist (HEL-KFC / 06OCT23)      */
/* -------------------------------------------------------------------------- */

const CHECKLIST: ChecklistStep[] = [
  { id: "1", title: "Verifique se o LIR foi recebido (se não, contate o CLC)" },
  { id: "2", title: "Inicie e faça login no Altéa FM" },
  { id: "3", title: "Selecione Ramp no menu Applications (somente JFE)" },
  { id: "4", title: "Procure o voo correto" },
  {
    id: "5",
    title:
      "Assine (Subscribe) as mensagens e adicione os dados do agente (incluindo o número de telefone)",
  },
  {
    id: "6",
    title:
      "Confira se a matrícula da aeronave no LIR, no Altéa FM e a matrícula real da aeronave são iguais",
  },
  {
    id: "7",
    title:
      "Se for necessária qualquer alteração no LIR, use o Altéa Messenger para avisar o CLC",
  },
  {
    id: "8",
    title:
      "Ao receber os números finais de carregamento dos carregadores, atualize o Altéa FM de acordo",
    items: [
      { text: "Atualize/corrija os números de série dos ULDs" },
      {
        text: "Confira se a carga (cargo) e a mala postal (mail) carregadas batem com o FM. Se os pesos não baterem, atualize os pesos brutos (Gross Weights) corretos no Altéa FM.",
      },
      {
        text: "Aguarde até receber os dados finais de carregamento da equipe de carregamento",
      },
      {
        text: "Primeiro, atualize a quantidade real de bagagens em cada commodity de bagagem que não seja “rest”, para refletir o carregamento real do compartimento ou ULD. A quantidade de peças de toda commodity de bagagem deve estar com status Finalized:",
        children: [
          {
            text: "JFE: sobrescreva com o número correto de peças (confirmado quando a fonte fica em negrito), mesmo que não haja alteração ou que o número de peças seja zero",
          },
          {
            text: "Mobile Ramp: mude a commodity de bagagem para o status Finalized",
          },
        ],
      },
      {
        text: "Isso garante que os números de bagagem das commodities finalizadas não mudem ao atualizar as posições “rest”.",
      },
      {
        text: "Depois que todas as commodities de bagagem não “rest” forem atualizadas e finalizadas, atualize o número de bagagens nas Rest Locations (se o “rest” for atualizado antes de as demais bagagens da mesma commodity serem finalizadas, o “rest” vai para a próxima posição não finalizada)",
      },
      {
        text: "Atualize a informação suplementar (SI) do LDM e/ou CPM, se for necessário avisar a estação de chegada",
      },
    ],
  },
  {
    id: "9",
    title: "Faça o Ramp Clear de todas as posições somente depois de:",
    items: [
      {
        text: "Carga atualizada no Altéa FM igual ao carregamento real da aeronave",
      },
    ],
    note: "Um Ramp Clearance bem-sucedido deixa todas as posições em cinza (JFE) / fundo verde (Mobile) e o Ramp Status muda para RF. Dependendo das configurações do Altéa FM e da quantidade de alterações feitas, pode ser necessário aceitar a tela de confirmação do Ramp Summary.",
  },
  {
    id: "10",
    title:
      "Após concluir o Ramp Clearance, o CLC emitirá o Final Loadsheet (com base na carga reportada) para os pilotos",
  },
  {
    id: "11",
    title:
      "Qualquer alteração na carga após o Ramp Clearance deve ser informada ao CLC imediatamente",
  },
];

const UNABLE_TO_MODIFY: ChecklistStep = {
  id: "unable",
  title:
    "Se a pessoa responsável pelo Ramp Clearance não conseguir modificar a carga no Altéa FM conforme o que foi realmente carregado",
  items: [
    {
      text: "Não finalize o Ramp Clearance com carga que não corresponde ao carregamento real",
    },
    {
      text: "Informe os detalhes finais do carregamento ao CLC (ex.: pelo Altéa Messenger)",
    },
    {
      text: "O CLC atualizará o Altéa FM e criará o Final Loadsheet com base nos números reportados",
    },
  ],
};

/* -------------------------------------------------------------------------- */
/*  Dados – Códigos (status e commodities)                                    */
/* -------------------------------------------------------------------------- */

const STATUS_GROUPS: CodeGroup[] = [
  {
    title: "Status geral do voo (General Flight Status)",
    rows: [
      row("GO", "Aberto", "Open"),
      row("GX", "Cancelado", "Cancelled"),
      row("GS", "Suspenso", "Suspended"),
      row("GL", "Bloqueado", "Locked"),
      row("GD", "Partiu", "Departed", true),
    ],
  },
  {
    title: "Status do Loadcontrol",
    rows: [
      row("LO", "Loadcontrol aberto", "Loadcontrol Open"),
      row(
        "LC",
        "Fechado – a distribuição de carga foi aprovada pelo Loadcontroller",
        "Closed – Load Distribution is approved by Loadcontroller",
      ),
      row(
        "LL",
        "Fechado – a distribuição de carga precisa ser aprovada pelo Loadcontroller",
        "Closed – Load Distribution needs to be approved by Loadcontroller",
      ),
      row(
        "LSF",
        "Loadsheet finalizado – o Final Loadsheet foi emitido",
        "Loadsheet Finalised – Final Loadsheet is issued",
        true,
      ),
      row("LX", "Loadcontrol cancelado", "Loadcontrol Cancelled"),
      row(
        "LI",
        "Loadcontrol ignorado – voo somente com check-in",
        "Loadcontrol Ignored – Check-In only Flight",
      ),
    ],
  },
  {
    title: "Status da rampa (Ramp Status)",
    rows: [
      row("RN", "Rampa não aberta", "Ramp Not Open"),
      row(
        "RO",
        "Rampa aberta – definido quando o LIR (Loading Instruction / Report) é criado",
        "Ramp Open – set when Loading Instruction / Report (LIR) is created",
      ),
      row(
        "RF",
        "Rampa finalizada – todas as posições passaram por Ramp Clearance",
        "Ramp Finalised – all positions have been Ramp Cleared",
        true,
      ),
      row("RS", "Rampa suspensa", "Ramp Suspended"),
      row("RX", "Rampa cancelada", "Ramp Cancelled"),
    ],
  },
  {
    title: "Status de aceitação (Acceptance Status)",
    rows: [
      row(
        "AN",
        "Aceitação não aberta – não há números de check-in",
        "Acceptance Not Open – Check-In figures are not present",
      ),
      row("AO", "Aceitação aberta", "Acceptance Open"),
      row(
        "AG",
        "Aceitação em fechamento – somente aceitação no portão",
        "Acceptance Closing – Gate acceptance only",
      ),
      row("AC", "Aceitação fechada", "Acceptance Closed"),
      row(
        "AF",
        "Aceitação finalizada – todos os passageiros embarcaram",
        "Acceptance Finalised – All passengers boarded",
        true,
      ),
      row(
        "AS",
        "Aceitação suspensa – nenhuma ação de aceitação pode ser executada",
        "Acceptance Suspended – No acceptance actions can be performed",
      ),
      row(
        "AI",
        "Aceitação ignorada – voo somente de peso e balanceamento",
        "Acceptance Ignored – Weight and Balance flight only",
      ),
    ],
  },
  {
    title: "Status de carregamento (Onload Status)",
    rows: [
      row("ON", "Onload não finalizado", "Onload Not Finalised"),
      row("OF", "Onload finalizado", "Onload Finalised"),
    ],
  },
  {
    title: "Status de embarque (Boarding Status)",
    rows: [
      row("BN", "Embarque não aberto", "Boarding Not Open"),
      row("BO", "Embarque aberto", "Boarding Open"),
      row("BC", "Embarque fechado", "Boarding Closed", true),
      row(
        "BI",
        "Embarque ignorado – voo somente de peso e balanceamento",
        "Boarding Ignored – Weight and Balance flight only",
      ),
      row("BS", "Embarque suspenso", "Boarding Suspended"),
    ],
  },
];

const COMMODITY_GROUPS: CodeGroup[] = [
  {
    title: "Commodities de carga da AY (Altéa FM AY Load Commodities)",
    rows: [
      row(
        "BB",
        "Bagagem local (inclui possível bagagem rush)",
        "Local Baggage (including possible rush baggage)",
      ),
      row("BF", "Bagagem prioritária", "Priority Baggage"),
      row(
        "BT",
        "Bagagem de transferência (inclui possível rush se etiquetada adiante a partir de HEL) (aplicação depende da configuração do AY DCS; tempo de conexão variável)",
        "Transfer Baggage (including possible rush if tagged onwards from HEL) (applicability depends on AY DCS set-ups, connection time variable)",
      ),
      row(
        "BH",
        "Bagagem de transferência de conexão curta (Hot Connection) (aplicação depende da configuração do AY DCS; tempo de conexão variável)",
        "Hot Connection Transfer Baggage (applicability depends on AY DCS set-ups, connection time variable)",
      ),
      row(
        "BL",
        "Bagagem de transferência longa (aplicação depende da configuração do AY DCS; tempo de conexão variável)",
        "Long Transfer Baggage (applicability depends on AY DCS set-ups, connection time variable)",
      ),
      row("C", "Carga", "Cargo"),
      row("M", "Mala postal", "Mail"),
      row(
        "E",
        "Equipamento (usado, por exemplo, para Flight Kit)",
        "Equipment (used for e.g. Flight Kit)",
      ),
      row("D", "Bagagem da tripulação", "Crew Baggage"),
      row(
        "Z",
        "Carga diversa (usada como alternativa para, por exemplo, AVI, WCH, CSU, EIC, EXP quando não incluídos em outras commodities)",
        "Miscellaneous load (used as a workaround for e.g. AVI, WCH, CSU, EIC, EXP if not included in other commodities)",
      ),
      row("X", "ULD vazio", "Empty ULD"),
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Dados – Treinamento (syllabus)                                            */
/* -------------------------------------------------------------------------- */

const TRAINING: TrainingModule[] = [
  {
    title: "Visão geral do processo do Centralised Load Control (CLC) da AY",
    duration: "1 h",
    remarks:
      "Foco nas responsabilidades da rampa, nas mensagens e no flight file. O foco do treinamento nos temas depende das necessidades e da experiência de cada pessoa.",
    items: [
      {
        text: "Responsabilidades",
        children: [
          { text: "Ramp GHSP" },
          { text: "Passenger GHSP" },
          { text: "Tripulação de voo (Flight Crew)" },
          { text: "Carga (Cargo)" },
          { text: "Centralised Load Control (CLC)" },
        ],
      },
      { text: "Procedimento NOTOC" },
      { text: "Mensagens (Messaging)" },
      { text: "Flight file" },
      { text: "Momento correto do Ramp Clearance" },
      { text: "Commodities de carga da AY" },
    ],
  },
  {
    title: "Aplicação Altéa FM e Ramp Clearance / Parte de treinamento no sistema",
    duration: "2,5 h",
    remarks:
      "A terminologia de alguns itens pode variar conforme o Altéa FM Ramp em uso seja o desktop ou o mobile.",
    items: [
      {
        text: "Demonstração da aplicação Altéa FM Ramp (feita pelo instrutor para os alunos)",
        children: [
          { text: "Login (Signing in)" },
          { text: "Tela de contatos (Contact Details)" },
          { text: "Buscar/encontrar voo (Search/Find Flight)" },
          { text: "Adicionar agente e assinar mensagens (Add Agent and Subscribe Messages)" },
          { text: "Barra de status, status do voo, menus" },
          { text: "Layout dos compartimentos (Compartment layout)" },
          { text: "Atualizar números de série dos ULDs" },
          { text: "Modificar pesos de carga e mala postal" },
          { text: "Modificar quantidade de bagagens" },
          { text: "Bagagem especial (Special baggage)" },
          { text: "Mover carga (Moving load)" },
          { text: "Dividir carga (Splitting load)" },
          { text: "Mover/trocar posições de ULD" },
          { text: "Excluir/adicionar ULDs ou códigos DG/SL (contatar o CLC)" },
          { text: "Descarregar itens (Offloading items)" },
          { text: "Finalizar o Ramp Clearance" },
          {
            text: "Atualizações de Supplementary Information (SI), política da AY sobre informações de SI",
          },
          { text: "Função Messenger" },
          { text: "Aba Documents: buscar e imprimir documentos" },
          { text: "Aba Flight Info" },
          { text: "Aba Passenger" },
          { text: "Aba Contacts" },
        ],
      },
      {
        text: "Exercícios práticos de Ramp Clearance no Altéa FM para os alunos (ambiente de treinamento Altéa)",
      },
    ],
  },
  {
    title: "Outros temas",
    duration: "0,5 h",
    remarks:
      "O foco do treinamento nos temas depende das necessidades e da experiência de cada pessoa.",
    items: [
      { text: "Comunicação com os CLCs" },
      { text: "Procedimento AY LMC" },
      {
        text: "Aspectos de segurança",
        children: [
          {
            text: "Relação entre o reporte de carga, os cálculos de peso e balanceamento e a segurança do voo",
          },
          {
            text: "Prevenção de erros (conferir corretamente os dados inseridos antes de finalizar o Ramp Clearance)",
          },
          {
            text: "Comunicação clara, transmissão verbal de dados e procedimento de readback (repetição para confirmação)",
          },
        ],
      },
      {
        text: "Procedimentos de contingência (Backup)",
        children: [
          { text: "Reporte manual de carga" },
          { text: "Falhas de sistema" },
        ],
      },
    ],
  },
  {
    title: "Acompanhamento em serviço (On the Job Tutoring)",
    duration: "Mínimo de 2 voos",
    remarks:
      "O OTJ e a quantidade de voos necessários dependem das necessidades e da experiência de cada pessoa.",
    items: [{ text: "Fazer o Ramp Clearance de voos reais acompanhado por um tutor" }],
  },
];

/* -------------------------------------------------------------------------- */
/*  Utilitários de busca                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Remove acentos e ignora maiúsculas/minúsculas, mantendo o mesmo
 * comprimento do texto original (necessário para destacar o trecho).
 */
const fold = (s: string): string =>
  Array.from(s)
    .map((c) => c.normalize("NFD")[0].toLowerCase())
    .join("");

const matches = (query: string, ...texts: string[]): boolean => {
  const q = fold(query.trim());
  if (!q) return true;
  return texts.some((t) => fold(t).includes(q));
};

const itemsToTexts = (items: Item[] = []): string[] =>
  items.flatMap((i) => [i.text, ...itemsToTexts(i.children)]);

function Highlight({ text, query }: { text: string; query: string }) {
  const q = fold(query.trim());
  if (!q) return <>{text}</>;

  const folded = fold(text);
  const parts: ReactNode[] = [];
  let cursor = 0;
  let idx = folded.indexOf(q, cursor);

  while (idx !== -1) {
    if (idx > cursor) parts.push(text.slice(cursor, idx));
    parts.push(
      <Box
        component="mark"
        key={idx}
        sx={{ bgcolor: "rgba(255, 213, 79, 0.4)", color: "inherit", borderRadius: 0.5, px: 0.25 }}
      >
        {text.slice(idx, idx + q.length)}
      </Box>,
    );
    cursor = idx + q.length;
    idx = folded.indexOf(q, cursor);
  }
  parts.push(text.slice(cursor));
  return <>{parts}</>;
}

/* -------------------------------------------------------------------------- */
/*  Componentes reutilizáveis                                                 */
/* -------------------------------------------------------------------------- */

function SearchField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <TextField
      fullWidth
      size="small"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      label={label}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: value ? (
            <InputAdornment position="end">
              <IconButton size="small" aria-label="Limpar busca" onClick={() => onChange("")}>
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : null,
        },
      }}
      sx={{ mb: 2 }}
    />
  );
}

function ItemList({
  items,
  query,
  depth = 0,
}: {
  items: Item[];
  query: string;
  depth?: number;
}) {
  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        mt: depth === 0 ? 1 : 0.5,
        pl: 3,
        listStyleType: depth === 0 ? "disc" : "circle",
      }}
    >
      {items.map((item, i) => (
        <Box component="li" key={i} sx={{ py: 0.25 }}>
          <Typography variant="body2" component="span">
            <Highlight text={item.text} query={query} />
          </Typography>
          {item.children && (
            <ItemList items={item.children} query={query} depth={depth + 1} />
          )}
        </Box>
      ))}
    </Box>
  );
}

function EmptyResult({ query }: { query: string }) {
  return (
    <Alert severity="info">
      Nada encontrado para “{query}”. Tente outro termo ou um código (ex.: RF, BC, LSF).
    </Alert>
  );
}

/* -------------------------------------------------------------------------- */
/*  Aba 1 – Checklist                                                         */
/* -------------------------------------------------------------------------- */

function ChecklistPanel() {
  const [query, setQuery] = useState("");

  const steps = useMemo(
    () =>
      CHECKLIST.filter((s) =>
        matches(query, s.title, s.note ?? "", ...itemsToTexts(s.items)),
      ),
    [query],
  );
  const showUnable = matches(
    query,
    UNABLE_TO_MODIFY.title,
    ...itemsToTexts(UNABLE_TO_MODIFY.items),
  );

  return (
    <>
      <SearchField
        value={query}
        onChange={setQuery}
        label="Buscar no checklist (ex.: LIR, bagagem, CLC, JFE)"
      />

      <Stack spacing={1.5}>
        {steps.map((step) => (
          <Paper key={step.id} variant="outlined" sx={{ p: 2 }}>
            <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
              <Chip
                label={step.id}
                color="primary"
                size="small"
                sx={{ minWidth: 36, fontWeight: 700 }}
              />
              <Box sx={{ flex: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  <Highlight text={step.title} query={query} />
                </Typography>
                {step.items && <ItemList items={step.items} query={query} />}
                {step.note && (
                  <Alert severity="info" sx={{ mt: 1.5 }}>
                    <Highlight text={step.note} query={query} />
                  </Alert>
                )}
              </Box>
            </Stack>
          </Paper>
        ))}

        {showUnable && (
          <Paper
            variant="outlined"
            sx={{ p: 2, borderColor: "warning.main", borderWidth: 2 }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              <Highlight text={UNABLE_TO_MODIFY.title} query={query} />
            </Typography>
            <ItemList items={UNABLE_TO_MODIFY.items ?? []} query={query} />
          </Paper>
        )}

        {steps.length === 0 && !showUnable && <EmptyResult query={query} />}
      </Stack>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Aba 2 – Códigos                                                           */
/* -------------------------------------------------------------------------- */

function CodeTable({ group, query }: { group: CodeGroup; query: string }) {
  return (
    <Paper variant="outlined">
      <Typography variant="subtitle1" sx={{ fontWeight: 600, px: 2, pt: 1.5, pb: 1 }}>
        {group.title}
      </Typography>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 90 }}>Código</TableCell>
              <TableCell>Significado</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {group.rows.map((r) => (
              <TableRow key={r.code} hover>
                <TableCell>
                  <Chip
                    size="small"
                    label={<Highlight text={r.code} query={query} />}
                    color={r.highlight ? "primary" : "default"}
                    variant={r.highlight ? "filled" : "outlined"}
                    sx={{ fontWeight: 700, minWidth: 44 }}
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    <Highlight text={r.description} query={query} />
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block" }}
                  >
                    <Highlight text={r.en} query={query} />
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

function CodesPanel() {
  const [query, setQuery] = useState("");

  const filterGroups = (groups: CodeGroup[]): CodeGroup[] =>
    groups
      .map((g) => ({
        ...g,
        rows: g.rows.filter((r) =>
          matches(query, r.code, r.description, r.en, g.title),
        ),
      }))
      .filter((g) => g.rows.length > 0);

  const status = useMemo(() => filterGroups(STATUS_GROUPS), [query]); // eslint-disable-line react-hooks/exhaustive-deps
  const commodities = useMemo(() => filterGroups(COMMODITY_GROUPS), [query]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <SearchField
        value={query}
        onChange={setQuery}
        label="Buscar código ou significado (ex.: RF, bloqueado, locked, bagagem)"
      />

      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
        Códigos em azul são os que estavam circulados no papel. Abaixo de cada
        significado está o texto original em inglês.
      </Typography>

      {status.length === 0 && commodities.length === 0 ? (
        <EmptyResult query={query} />
      ) : (
        <Stack spacing={3}>
          {status.length > 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Indicadores de status de voo (Altéa DCS)
              </Typography>
              <Stack spacing={2}>
                {status.map((g) => (
                  <CodeTable key={g.title} group={g} query={query} />
                ))}
              </Stack>
            </Box>
          )}

          {commodities.length > 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Commodities de carga
              </Typography>
              <Stack spacing={2}>
                {commodities.map((g) => (
                  <CodeTable key={g.title} group={g} query={query} />
                ))}
              </Stack>
            </Box>
          )}
        </Stack>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Aba 3 – Treinamento                                                       */
/* -------------------------------------------------------------------------- */

function TrainingPanel() {
  const [query, setQuery] = useState("");

  const modules = useMemo(
    () =>
      TRAINING.filter((m) =>
        matches(query, m.title, m.remarks ?? "", m.duration ?? "", ...itemsToTexts(m.items)),
      ),
    [query],
  );

  return (
    <>
      <SearchField
        value={query}
        onChange={setQuery}
        label="Buscar no programa de treinamento (ex.: messenger, contingência, OTJ)"
      />

      <Stack spacing={1.5}>
        {modules.map((m) => (
          <Paper key={m.title} variant="outlined" sx={{ p: 2 }}>
            <Stack
              direction="row"
              spacing={2}
              sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
            >
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                <Highlight text={m.title} query={query} />
              </Typography>
              {m.duration && <Chip size="small" label={m.duration} />}
            </Stack>
            <ItemList items={m.items} query={query} />
            {m.remarks && (
              <Alert severity="info" sx={{ mt: 1.5 }}>
                <Highlight text={m.remarks} query={query} />
              </Alert>
            )}
          </Paper>
        ))}
        {modules.length === 0 && <EmptyResult query={query} />}
      </Stack>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Página                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Tema escuro local, aplicado só a esta página.
 * Ajuste `paper` e `primary` para combinar com as cores do seu site.
 */
const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#4da3ff" },
    background: { default: "#14161a", paper: "#1e2127" },
    divider: "rgba(255, 255, 255, 0.14)",
  },
});

export default function FinnairReferencePage() {
  return (
    <ThemeProvider theme={darkTheme}>
      <PageContent />
    </ThemeProvider>
  );
}

function PageContent() {
  const [tab, setTab] = useState(0);

  return (
    <Container
      maxWidth="md"
      sx={{ py: 3, color: "text.primary", textAlign: "left" }}
    >
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
        Finnair – Altéa FM Ramp
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Material de consulta rápida. Fonte: Finnair Altéa FM Ramp Clearance Checklist
        (HEL-KFC / 06OCT23). Confirme sempre com a versão oficial mais recente.
      </Typography>

      <Tabs
        value={tab}
        onChange={(_, v: number) => setTab(v)}
        variant="scrollable"
        allowScrollButtonsMobile
        sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}
      >
        <Tab label="Checklist" />
        <Tab label="Códigos" />
        <Tab label="Treinamento" />
      </Tabs>

      {tab === 0 && <ChecklistPanel />}
      {tab === 1 && <CodesPanel />}
      {tab === 2 && <TrainingPanel />}
    </Container>
  );
}