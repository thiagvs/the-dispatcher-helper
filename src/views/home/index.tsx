import { Box, Card, CardActionArea, Stack, Typography } from "@mui/material";
import FlightTakeoffIcon from "@mui/icons-material/FlightTakeoff";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import { useNavigate } from "react-router-dom";
import { useRole, type Role } from "../../context/RoleContext";
import type { JSX } from "react";

export const roleHomeRoute: Record<Role, string> = {
    dispatcher: "/loads",
    acolhimento: "/booking-commands",
};

const options: { role: Role; title: string; subtitle: string; icon: JSX.Element }[] = [
    {
        role: "dispatcher",
        title: "Dispatcher",
        subtitle: "Cargas, atrasos, direitos e contatos",
        icon: <FlightTakeoffIcon sx={{ fontSize: 40 }} />,
    },
    {
        role: "acolhimento",
        title: "Check-in (Balcão)",
        subtitle: "Comandos de reserva e apoio ao passageiro",
        icon: <SupportAgentIcon sx={{ fontSize: 40 }} />,
    },
];

const Home = () => {
    const { setRole } = useRole();
    const navigate = useNavigate();

    const choose = (role: Role) => {
        setRole(role);
        navigate(roleHomeRoute[role]);
    };

    return (
        <Box sx={{ maxWidth: 480, mx: "auto", pt: 4 }}>
            <Typography variant="h4" sx={{ color: "#fff", fontWeight: 700, mb: 1 }}>
                The Dispatcher Helper
            </Typography>
            <Typography sx={{ color: "#9aa7b4", mb: 3 }}>
                Qual função você exerce agora?
            </Typography>

            <Stack spacing={2}>
                {options.map((opt) => (
                    <Card key={opt.role} sx={{ bgcolor: "#1b2530", color: "#fff", borderRadius: 3 }}>
                        <CardActionArea onClick={() => choose(opt.role)} sx={{ p: 2.5 }}>
                            <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
                                <Box sx={{ color: "#7cc4ff", display: "flex" }}>{opt.icon}</Box>
                                <Box>
                                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                        {opt.title}
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: "#9aa7b4" }}>
                                        {opt.subtitle}
                                    </Typography>
                                </Box>
                            </Stack>
                        </CardActionArea>
                    </Card>
                ))}
            </Stack>
        </Box>
    );
};

export default Home;