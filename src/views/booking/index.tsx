import { useState } from "react";
import {
    Alert,
    Box,
    Card,
    CardActionArea,
    Chip,
    Snackbar,
    Stack,
    Typography,
} from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { bookingCommands } from "../../data/bookingCommands";

const copyText = async (text: string) => {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        // Fallback para navegadores/contextos sem Clipboard API
        const el = document.createElement("textarea");
        el.value = text;
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
    }
};

const BookingCommandsPage = () => {
    const [copied, setCopied] = useState<string | null>(null);

    const handleCopy = async (value: string) => {
        await copyText(value);
        setCopied(value);
    };

    return (
        <Box sx={{ maxWidth: 720, mx: "auto" }}>
            <Typography variant="h5" sx={{ color: "#fff", fontWeight: 700, mb: 0.5 }}>
                Exemplos de comandos de reserva
            </Typography>
            <Typography variant="body2" sx={{ color: "#9aa7b4", mb: 2 }}>
                Toque em um comando para copiá-lo.
            </Typography>

            <Stack spacing={1.5}>
                {bookingCommands.map((cmd) => (
                    <Card
                        key={cmd.display}
                        sx={{ bgcolor: "#1b2530", color: "#fff", borderRadius: 2 }}
                    >
                        <CardActionArea
                            onClick={() => handleCopy(cmd.copy)}
                            sx={{ p: 1.5 }}
                            aria-label={`Copiar ${cmd.copy}`}
                        >
                            <Box sx={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 1 }}>
                                <Typography
                                    sx={{
                                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                                        fontWeight: 700,
                                        fontSize: "1.05rem",
                                        color: "#7cc4ff",
                                        wordBreak: "break-all",
                                    }}
                                >
                                    {cmd.display}
                                </Typography>
                                <ContentCopyIcon sx={{ fontSize: 18, color: "#9aa7b4", flexShrink: 0 }} />
                            </Box>
                            <Typography variant="body2" sx={{ color: "#d5dde5", mt: 0.75 }}>
                                {cmd.description}
                            </Typography>
                        </CardActionArea>

                        {cmd.extras && (
                            <Box sx={{ display: "flex", flexDirection: "row", gap: 0.75, px: 1.5, pb: 1.5, flexWrap: "wrap" }}>
                                {cmd.extras.map((extra) => (
                                    <Chip
                                        key={extra.label}
                                        size="small"
                                        label={`${extra.label} · ${extra.hint}`}
                                        onClick={() => handleCopy(extra.value)}
                                        sx={{ bgcolor: "#2a3745", color: "#fff" }}
                                    />
                                ))}
                            </Box>
                        )}
                    </Card>
                ))}
            </Stack>

            <Snackbar
                open={copied !== null}
                autoHideDuration={1600}
                onClose={() => setCopied(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert severity="success" variant="filled" onClose={() => setCopied(null)}>
                    Copiado: {copied}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default BookingCommandsPage;