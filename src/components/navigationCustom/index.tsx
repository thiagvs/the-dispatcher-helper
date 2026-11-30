import * as React from "react";
import { useNavigate } from "react-router-dom";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import ViewListIcon from "@mui/icons-material/ViewList";
import WorkIcon from "@mui/icons-material/Work";
import PhoneIcon from "@mui/icons-material/Phone";
import FolderCopyIcon from '@mui/icons-material/FolderCopy';
import TableViewIcon from '@mui/icons-material/TableView';
import AirplanemodeActiveIcon from '@mui/icons-material/AirplanemodeActive';

const NavigatorCustom: React.FC = () => {
    const [value, setValue] = React.useState(0);
    const navigate = useNavigate();

    const routes = ["/", "/finnair", "/delays", "/tips", "/contacts", "/rights"];

    return (
        <>
           <div className="sticky bottom-0 left-0 w-full h-16 bg-[#1a222c] border-t border-gray-800 z-50">
                <BottomNavigation
                    sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, width: '100%', background: '#2e2d2a' }}
                    showLabels
                    value={value}
                    onChange={(event, newValue) => {
                        console.log("Event:", event);
                        setValue(newValue);
                        navigate(routes[newValue]);
                    }}
                >
                    <BottomNavigationAction label="Carregamento" style={{'color': '#9ca3af'}} icon={<WorkIcon />} />
                    <BottomNavigationAction label="Finnair" style={{'color': '#9ca3af'}} icon={<AirplanemodeActiveIcon />} />
                    <BottomNavigationAction label="Delays" style={{'color': '#9ca3af'}} icon={<TableViewIcon />} />
                    <BottomNavigationAction label="Dicas" style={{'color': '#9ca3af'}} icon={<ViewListIcon />} />
                    <BottomNavigationAction label="Contatos e informações" style={{'color': '#9ca3af'}} icon={<PhoneIcon />} />
                    <BottomNavigationAction label="Direito das companhias" style={{'color': '#9ca3af'}} icon={<FolderCopyIcon />} />
                </BottomNavigation>
            </div >
        </>

    );
};

export default NavigatorCustom;