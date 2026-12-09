import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import type { ReactElement } from "react";
import SideMenu from "./components/sideMenu";
import Home from "./views/home";
import Loads from "./views/load";
import Contacts from "./views/contacts";
import Tips from "./views/tips";
import CompaniesRights from "./views/rights";
import CustomFooter from "./components/customFooter";
import Delays from "./views/delays";
import FinnairReferencePage from "./views/finnair";
import BookingCommandsPage from "./views/booking";
import { RoleProvider, useRole } from "./context/RoleContext";

// Sem função escolhida, qualquer rota interna volta para a Home.
const RequireRole = ({ children }: { children: ReactElement }) => {
    const { role } = useRole();
    return role ? children : <Navigate to="/" replace />;
};

const AppContent = () => (
    // Sem altura fixa nem overflow escondido: a página cresce com o conteúdo
    // e o footer sempre vem depois dele, rolando junto com a página.
    <div className="flex flex-col min-h-dvh bg-[#12181f]">
        <SideMenu />
        <main className="flex-1 p-4">
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/loads" element={<RequireRole><Loads /></RequireRole>} />
                <Route path="/tips" element={<RequireRole><Tips /></RequireRole>} />
                <Route path="/contacts" element={<RequireRole><Contacts /></RequireRole>} />
                <Route path="/delays" element={<RequireRole><Delays /></RequireRole>} />
                <Route path="/rights" element={<RequireRole><CompaniesRights /></RequireRole>} />
                <Route path="/finnair" element={<RequireRole><FinnairReferencePage /></RequireRole>} />
                <Route
                    path="/booking-commands"
                    element={<RequireRole><BookingCommandsPage /></RequireRole>}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </main>
        <div className="px-4">
            <CustomFooter />
        </div>
    </div>
);

const MainLayout = () => (
    <BrowserRouter>
        <RoleProvider>
            <AppContent />
        </RoleProvider>
    </BrowserRouter>
);

export default MainLayout;