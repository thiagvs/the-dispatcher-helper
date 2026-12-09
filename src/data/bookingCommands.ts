export interface CommandExtra {
    label: string;
    value: string;
    hint: string;
}

export interface BookingCommand {
    /** Texto exibido no cartão */
    display: string;
    /** Texto que vai para a área de transferência */
    copy: string;
    description: string;
    /** Comandos auxiliares citados na descrição (também copiáveis) */
    extras?: CommandExtra[];
}

export const bookingCommands: BookingCommand[] = [
    {
        display: "NT1",
        copy: "NT1",
        description: "Define o número de viajantes como 1.",
    },
    {
        display: "N- (return)",
        copy: "N-",
        description:
            "O sistema pedirá os nomes dos passageiros no formato Sobrenome/primeiro-nome-título. Exemplo: SIMPSON/HOMER-MR.",
        extras: [{ label: "CHD", value: "CHD", hint: "Título para criança" }],
    },
    {
        display: "P- (return)",
        copy: "P-",
        description: "O sistema pedirá os telefones de contato do passageiro.",
    },
    {
        display: "A- (return)",
        copy: "A-",
        description:
            "O sistema pedirá os dados de endereço. Como alternativa, use PC para busca por código postal.",
        extras: [{ label: "PC", value: "PC", hint: "Busca por código postal" }],
    },
    {
        display: "B-1",
        copy: "B-1",
        description: "Adiciona 1 bagagem despachada (de porão) à reserva do passageiro.",
    },
    {
        display: "F-",
        copy: "F-",
        description: "Pagamento.",
    },
    {
        display: "F-CA(ESPAÇO)/",
        copy: "F-CA /",
        description: "Pagamento em dinheiro.",
    },
    {
        display: "F-(CÓDIGO DO CARTÃO)(NÚMERO)-(VALIDADE)/",
        copy: "F-VI5432154321-1012/",
        description:
            "Pagamento com cartão. Exemplo: F-VI5432154321-1012/ (o texto copiado é este exemplo: troque pelos dados reais).",
        extras: [
            { label: "VI", value: "VI", hint: "Visa" },
            { label: "MC", value: "MC", hint: "Mastercard" },
            { label: "AX", value: "AX", hint: "American Express" },
            { label: "DC", value: "DC", hint: "Diners Club" },
            { label: "DL", value: "DL", hint: "Cartão de débito" },
            { label: "SW", value: "SW", hint: "Switch/Solo/Maestro" },
            { label: "EL", value: "EL", hint: "Electron" },
        ],
    },
    {
        display: "T-A",
        copy: "T-A",
        description:
            "Define o bilhete como imprimível no aeroporto, na partida (única opção usada no balcão de vendas do aeroporto).",
    },
    {
        display: "R-",
        copy: "R-",
        description:
            "Recebido por: informe suas iniciais e o nome do cliente. Se a reserva for feita pelo próprio passageiro que viaja, digite pax.",
        extras: [{ label: "pax", value: "pax", hint: "Cliente é o passageiro" }],
    },
    {
        display: "C-",
        copy: "C-",
        description:
            "Deve sempre haver um comentário informando que você confirmou a política na íntegra (ou seja, \"Políticas e Procedimentos explicados\").",
    },
    {
        display: "-1/2",
        copy: "-1/2",
        description:
            "Associa o passageiro nº 1 à linha nº 2 do itinerário de voo. Se todos os passageiros viajam em todos os voos, digite -ALL.",
        extras: [{ label: "-ALL", value: "-ALL", hint: "Todos os passageiros, todos os voos" }],
    },
    {
        display: "TD- (return)",
        copy: "TD-",
        description:
            "Comando TravelDoc: para voos que exigem informações antecipadas do passageiro (API), o sistema pedirá os dados do documento, como o passaporte.",
    },
];