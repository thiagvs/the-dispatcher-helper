import { useState, type ReactElement } from "react";
import {
    AppBar,
    Box,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import LightbulbIcon from "@mui/icons-material/Lightbulb";
import ContactPhoneIcon from "@mui/icons-material/ContactPhone";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import GavelIcon from "@mui/icons-material/Gavel";
import FlightIcon from "@mui/icons-material/Flight";
import TerminalIcon from "@mui/icons-material/Terminal";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useLocation, useNavigate } from "react-router-dom";
import { useRole, type Role } from "../../context/RoleContext";

interface MenuItem {
    label: string;
    path: string;
    icon: ReactElement;
}

// Ajuste os rótulos/ícones conforme o seu NavigatorCustom antigo.
const menuByRole: Record<Role, MenuItem[]> = {
    dispatcher: [
        { label: "Cargas", path: "/loads", icon: <LocalShippingIcon /> },
        { label: "Dicas", path: "/tips", icon: <LightbulbIcon /> },
        { label: "Contatos", path: "/contacts", icon: <ContactPhoneIcon /> },
        { label: "Atrasos", path: "/delays", icon: <AccessTimeIcon /> },
        { label: "Direitos", path: "/rights", icon: <GavelIcon /> },
        { label: "Finnair", path: "/finnair", icon: <FlightIcon /> },
    ],
    acolhimento: [
        { label: "Comandos de reserva", path: "/booking-commands", icon: <TerminalIcon /> },
        { label: "Contatos", path: "/contacts", icon: <ContactPhoneIcon /> },
        { label: "Direitos", path: "/rights", icon: <GavelIcon /> },
        { label: "Atrasos", path: "/delays", icon: <AccessTimeIcon /> },
    ],
};

const roleLabel: Record<Role, string> = {
    dispatcher: "Dispatcher",
    acolhimento: "Check-in (Balcão)",
};

const DRAWER_WIDTH = 280;

const SideMenu = () => {
    const [open, setOpen] = useState(false);
    const { role, clearRole } = useRole();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const items = role ? menuByRole[role] : [];

    const go = (path: string) => {
        navigate(path);
        setOpen(false);
    };

    const changeRole = () => {
        clearRole();
        setOpen(false);
        navigate("/");
    };

    return (
        <>
            <AppBar position="fixed" elevation={0} sx={{ bgcolor: "#1b2530" }}>
                <Toolbar>
                    {role && (
                        <IconButton
                            edge="start"
                            color="inherit"
                            aria-label="Abrir menu"
                            onClick={() => setOpen(true)}
                            sx={{ mr: 1 }}
                        >
                            <MenuIcon />
                        </IconButton>
                    )}
                    <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
                       The Dispatcher Helper
                    </Typography>
                    {role && (
                        <Typography variant="body2" sx={{ color: "#9aa7b4" }}>
                            {roleLabel[role]}
                        </Typography>
                    )}
                </Toolbar>
            </AppBar>
            {/* Espaçador para o conteúdo não ficar atrás da AppBar fixa */}
            <Toolbar />

            <Drawer
                anchor="left"
                open={open}
                onClose={() => setOpen(false)}
                slotProps={{ paper: { sx: { width: DRAWER_WIDTH, bgcolor: "#12181f", color: "#fff" } } }}
            >
                <Box sx={{ p: 2 }}>
                    <Typography variant="subtitle2" sx={{ color: "#9aa7b4" }}>
                        Função
                    </Typography>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {role ? roleLabel[role] : ""}
                    </Typography>
                </Box>
                <Divider sx={{ borderColor: "#2a3745" }} />

                <List sx={{ flex: 1 }}>
                    {items.map((item) => (
                        <ListItemButton
                            key={item.path}
                            selected={pathname === item.path}
                            onClick={() => go(item.path)}
                            sx={{
                                "&.Mui-selected": { bgcolor: "#1f2d3b" },
                                "&.Mui-selected:hover": { bgcolor: "#243546" },
                            }}
                        >
                            <ListItemIcon sx={{ color: "#7cc4ff", minWidth: 40 }}>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    ))}
                </List>

                <Divider sx={{ borderColor: "#2a3745" }} />
                <List>
                    <ListItemButton onClick={changeRole}>
                        <ListItemIcon sx={{ color: "#9aa7b4", minWidth: 40 }}>
                            <SwapHorizIcon />
                        </ListItemIcon>
                        <ListItemText primary="Trocar função" />
                    </ListItemButton>
                </List>
            </Drawer>
        </>
    );
};

export default SideMenu;