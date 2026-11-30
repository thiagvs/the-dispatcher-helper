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
  description: string;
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

/* -------------------------------------------------------------------------- */
/*  Dados – Checklist de Ramp Clearance                                       */
/*  Fonte: Finnair Altéa FM Ramp Clearance Checklist (HEL-KFC / 06OCT23)      */
/* -------------------------------------------------------------------------- */

const CHECKLIST: ChecklistStep[] = [
  { id: "1", title: "Check that LIR is received (if not, contact CLC)" },
  { id: "2", title: "Start Up and Log-in to Altéa FM" },
  { id: "3", title: "Select Ramp from Applications menu (JFE only)" },
  { id: "4", title: "Search for correct flight" },
  {
    id: "5",
    title: "Subscribe messages and add agent details (including phone number)",
  },
  {
    id: "6",
    title:
      "Check that aircraft registration in LIR, Altéa FM and actual registration of the aircraft matches",
  },
  {
    id: "7",
    title: "If any changes to LIR are required use Altéa Messenger to notify CLC",
  },
  {
    id: "8",
    title:
      "When final loading figures are received from loaders update Altéa FM accordingly",
    items: [
      { text: "Update/correct ULD serial numbers" },
      {
        text: "Check that loaded cargo and mail matches with FM. If weights do not match, update the correct Gross Weights to Altéa FM.",
      },
      {
        text: "Wait until you have received final loading data from the loading group",
      },
      {
        text: "First update actual baggage pieces on each non-rest baggage commodity to match actual loading of the compartment or ULD. Amount of pieces of every baggage commodity must be in finalized status:",
        children: [
          {
            text: "JFE: overwritten with correct number of pieces (confirmed, font turns bold), even if there are no change or pieces is zero",
          },
          { text: "Mobile Ramp: change baggage commodity to Finalized -status" },
        ],
      },
      {
        text: "This will ensure baggage figures of finalized commodities will not change when updating rest positions.",
      },
      {
        text: "After all non-rest baggage commodities have been updated and finalized, update number of baggage pieces in Rest Locations (if rest is updated before other baggage of same commodity is finalized, rest will move to next non-finalized position)",
      },
      {
        text: "Update LDM and/or CPM SI supplementary information if any additional info is required to notify arriving station",
      },
    ],
  },
  {
    id: "9",
    title: "Ramp Clear all positions only after:",
    items: [
      {
        text: "Load updated to Altéa FM match with actual loading of the aircraft",
      },
    ],
    note: "Successful Ramp Clearance will update all positions in grey colour (JFE) / green background (Mobile) and Ramp Status will change to RF. Depending on Altéa FM system settings and amount of changes made, Ramp Summary confirmation screen might need to be accepted.",
  },
  {
    id: "10",
    title:
      "After Ramp Clearance is complete, CLC will issue Final Loadsheet (based on reported load) to pilots",
  },
  {
    id: "11",
    title:
      "Any changes to load after Ramp Clearance shall be informed to CLC immediately",
  },
];

const UNABLE_TO_MODIFY: ChecklistStep = {
  id: "unable",
  title:
    "If person responsible for Ramp Clearance is unable to modify load in Altéa FM according to what is actually loaded",
  items: [
    { text: "Do not finalize Ramp Clearance with load that is not matching actual loading" },
    { text: "Inform final loading details to CLC (e.g. with Altéa Messenger)" },
    {
      text: "CLC will update Altéa FM accordingly and create Final Loadsheet based on reported figures",
    },
  ],
};

/* -------------------------------------------------------------------------- */
/*  Dados – Códigos (status e commodities)                                    */
/* -------------------------------------------------------------------------- */

const STATUS_GROUPS: CodeGroup[] = [
  {
    title: "General Flight Status",
    rows: [
      { code: "GO", description: "Open" },
      { code: "GX", description: "Cancelled" },
      { code: "GS", description: "Suspended" },
      { code: "GL", description: "Locked" },
      { code: "GD", description: "Departed", highlight: true },
    ],
  },
  {
    title: "Loadcontrol Status",
    rows: [
      { code: "LO", description: "Loadcontrol Open" },
      { code: "LC", description: "Closed – Load Distribution is approved by Loadcontroller" },
      { code: "LL", description: "Closed – Load Distribution needs to be approved by Loadcontroller" },
      { code: "LSF", description: "Loadsheet Finalised – Final Loadsheet is issued", highlight: true },
      { code: "LX", description: "Loadcontrol Cancelled" },
      { code: "LI", description: "Loadcontrol Ignored – Check-In only Flight" },
    ],
  },
  {
    title: "Ramp Status",
    rows: [
      { code: "RN", description: "Ramp Not Open" },
      { code: "RO", description: "Ramp Open – set when Loading Instruction / Report (LIR) is created" },
      { code: "RF", description: "Ramp Finalised – all positions have been Ramp Cleared", highlight: true },
      { code: "RS", description: "Ramp Suspended" },
      { code: "RX", description: "Ramp Cancelled" },
    ],
  },
  {
    title: "Acceptance Status",
    rows: [
      { code: "AN", description: "Acceptance Not Open – Check-In figures are not present" },
      { code: "AO", description: "Acceptance Open" },
      { code: "AG", description: "Acceptance Closing – Gate acceptance only" },
      { code: "AC", description: "Acceptance Closed" },
      { code: "AF", description: "Acceptance Finalised – All passengers boarded", highlight: true },
      { code: "AS", description: "Acceptance Suspended – No acceptance actions can be performed" },
      { code: "AI", description: "Acceptance Ignored – Weight and Balance flight only" },
    ],
  },
  {
    title: "Onload Status",
    rows: [
      { code: "ON", description: "Onload Not Finalised" },
      { code: "OF", description: "Onload Finalised" },
    ],
  },
  {
    title: "Boarding Status",
    rows: [
      { code: "BN", description: "Boarding Not Open" },
      { code: "BO", description: "Boarding Open" },
      { code: "BC", description: "Boarding Closed", highlight: true },
      { code: "BI", description: "Boarding Ignored – Weight and Balance flight only" },
      { code: "BS", description: "Boarding Suspended" },
    ],
  },
];

const COMMODITY_GROUPS: CodeGroup[] = [
  {
    title: "Altéa FM AY Load Commodities",
    rows: [
      { code: "BB", description: "Local Baggage (including possible rush baggage)" },
      { code: "BF", description: "Priority Baggage" },
      {
        code: "BT",
        description:
          "Transfer Baggage (including possible rush if tagged onwards from HEL) (applicability depends on AY DCS set-ups, connection time variable)",
      },
      {
        code: "BH",
        description:
          "Hot Connection Transfer Baggage (applicability depends on AY DCS set-ups, connection time variable)",
      },
      {
        code: "BL",
        description:
          "Long Transfer Baggage (applicability depends on AY DCS set-ups, connection time variable)",
      },
      { code: "C", description: "Cargo" },
      { code: "M", description: "Mail" },
      { code: "E", description: "Equipment (used for e.g. Flight Kit)" },
      { code: "D", description: "Crew Baggage" },
      {
        code: "Z",
        description:
          "Miscellaneous load (used as a workaround for e.g. AVI, WCH, CSU, EIC, EXP if not included in other commodities)",
      },
      { code: "X", description: "Empty ULD" },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Dados – Treinamento (syllabus)                                            */
/* -------------------------------------------------------------------------- */

const TRAINING: TrainingModule[] = [
  {
    title: "AY Centralised Load Control (CLC) Process Overview",
    duration: "1 h",
    remarks:
      "Focus on ramp responsibilities, messaging and flight file. Training focus of subjects based on individual needs and background.",
    items: [
      {
        text: "Responsibilities",
        children: [
          { text: "Ramp GHSP" },
          { text: "Passenger GHSP" },
          { text: "Flight Crew" },
          { text: "Cargo" },
          { text: "Centralised Load Control (CLC)" },
        ],
      },
      { text: "NOTOC procedure" },
      { text: "Messaging" },
      { text: "Flight file" },
      { text: "Correct timing of ramp clearance" },
      { text: "AY load commodities" },
    ],
  },
  {
    title: "Altéa FM application and Ramp Clearance / System Training Part",
    duration: "2,5 h",
    remarks:
      "Terminology of some items might vary depending if desktop or mobile Ramp Altéa FM is in use.",
    items: [
      {
        text: "Altéa FM Ramp Application walkthrough (demonstrated by trainer to trainees)",
        children: [
          { text: "Signing in" },
          { text: "Contact Details -Screen" },
          { text: "Search/Find Flight" },
          { text: "Add Agent and Subscribe Messages" },
          { text: "Status bar, Flight Statuses, Menus" },
          { text: "Compartment layout" },
          { text: "Updating ULD serial numbers" },
          { text: "Modifying cargo and mail weights" },
          { text: "Modifying baggage pieces" },
          { text: "Special baggage" },
          { text: "Moving load" },
          { text: "Splitting load" },
          { text: "Moving/swapping ULD positions" },
          { text: "Deleting/adding ULDs or DG/SL -codes (contact CLC)" },
          { text: "Offloading items" },
          { text: "Finalising Ramp Clearance" },
          { text: "Supplementary Information updates, AY policy regarding SI-information" },
          { text: "Messenger -function" },
          { text: "Documents -tab, retrieving and printing of documents" },
          { text: "Flight Info -tab" },
          { text: "Passenger -tab" },
          { text: "Contacts -tab" },
        ],
      },
      { text: "Altéa FM Ramp Clearance hands-on exercises for trainees (Altéa skilling environment)" },
    ],
  },
  {
    title: "Other Topics",
    duration: "0,5 h",
    remarks: "Training focus of subjects based on individual needs and background.",
    items: [
      { text: "Communication with CLC's" },
      { text: "AY LMC procedure" },
      {
        text: "Safety aspects",
        children: [
          { text: "relation of load reporting to weight and balance calculations and flight safety" },
          {
            text: "Mistake prevention (proper cross-check of inputted data before finalising Ramp Clearance)",
          },
          {
            text: "Clear communication, verbal transmission of data and readback procedure",
          },
        ],
      },
      {
        text: "Backup procedures",
        children: [{ text: "Manual load reporting" }, { text: "System failures" }],
      },
    ],
  },
  {
    title: "On the Job Tutoring",
    duration: "Minimum 2 flights",
    remarks:
      "OTJ and amount of required flights is based on individual needs and background.",
    items: [{ text: "Ramp Clearing live flights with tutor" }],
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
        label="Buscar no checklist (ex.: LIR, baggage, CLC, JFE)"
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
            {group.rows.map((row) => (
              <TableRow key={row.code} hover>
                <TableCell>
                  <Chip
                    size="small"
                    label={<Highlight text={row.code} query={query} />}
                    color={row.highlight ? "primary" : "default"}
                    variant={row.highlight ? "filled" : "outlined"}
                    sx={{ fontWeight: 700, minWidth: 44 }}
                  />
                </TableCell>
                <TableCell>
                  <Highlight text={row.description} query={query} />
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
        rows: g.rows.filter((r) => matches(query, r.code, r.description, g.title)),
      }))
      .filter((g) => g.rows.length > 0);

  const status = useMemo(() => filterGroups(STATUS_GROUPS), [query]); // eslint-disable-line react-hooks/exhaustive-deps
  const commodities = useMemo(() => filterGroups(COMMODITY_GROUPS), [query]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <SearchField
        value={query}
        onChange={setQuery}
        label="Buscar código ou significado (ex.: RF, locked, baggage)"
      />

      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 2 }}>
        Códigos em azul são os que estavam circulados no papel.
      </Typography>

      {status.length === 0 && commodities.length === 0 ? (
        <EmptyResult query={query} />
      ) : (
        <Stack spacing={3}>
          {status.length > 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Altéa DCS Flight Status Indicators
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
                Load Commodities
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
        label="Buscar no programa de treinamento (ex.: messenger, backup, OTJ)"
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