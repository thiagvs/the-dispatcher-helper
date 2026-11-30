import { BrowserRouter, Route, Routes } from "react-router-dom";
import NavigatorCustom from "./components/navigationCustom";
import Loads from "./views/load";
import Contacts from "./views/contacts";
import Tips from "./views/tips";
import CompaniesRights from "./views/rights";
import CustomFooter from "./components/customFooter"; // Certifique-se de importar o Footer aqui
import Delays from "./views/delays";
import FinnairReferencePage from "./views/finnair";

const MainLayout = () => {
    return (
        <BrowserRouter>
            <div className="flex flex-col h-screen bg-[#12181f] overflow-hidden">
                <main className="flex-1 flex flex-col justify-between p-4 pb-24">
                    <div>
                        <Routes>
                            <Route path="/" element={<Loads />} />
                            <Route path="/tips" element={<Tips />} />
                            <Route path="/contacts" element={<Contacts />} />
                            <Route path="/delays" element={<Delays />} />
                            <Route path="/rights" element={<CompaniesRights />} />
                            <Route path="/finnair" element={<FinnairReferencePage />} />
                        </Routes>
                    </div>
                    <CustomFooter />
                </main>
                <NavigatorCustom />
            </div>
        </BrowserRouter>
    );
};

export default MainLayout;