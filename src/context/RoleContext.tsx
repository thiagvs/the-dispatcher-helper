import { createContext, useContext, useState, type ReactNode } from "react";

export type Role = "dispatcher" | "acolhimento";

const STORAGE_KEY = "dispatcher-helper:role";

interface RoleContextValue {
    role: Role | null;
    setRole: (role: Role) => void;
    clearRole: () => void;
}

const RoleContext = createContext<RoleContextValue | undefined>(undefined);

const readStoredRole = (): Role | null => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored === "dispatcher" || stored === "acolhimento" ? stored : null;
    } catch {
        return null;
    }
};

export const RoleProvider = ({ children }: { children: ReactNode }) => {
    const [role, setRoleState] = useState<Role | null>(readStoredRole);

    const setRole = (next: Role) => {
        setRoleState(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            /* sem storage: segue só em memória */
        }
    };

    const clearRole = () => {
        setRoleState(null);
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {
            /* noop */
        }
    };

    return (
        <RoleContext.Provider value={{ role, setRole, clearRole }}>
            {children}
        </RoleContext.Provider>
    );
};

export const useRole = () => {
    const ctx = useContext(RoleContext);
    if (!ctx) throw new Error("useRole deve ser usado dentro de <RoleProvider>");
    return ctx;
};