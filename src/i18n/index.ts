import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Language = "es" | "en";

export const translations = {
  es: {
    // Tabs
    tabToday: "Hoy",
    tabGoals: "Metas",
    tabFinance: "Finanzas",
    tabConfig: "Config",

    // Hoy
    todayGreeting: "Hola, hoy toca",
    stepsTitle: "Pasos del día",
    stepsReward: "¡Meta cumplida! Café desbloqueado para mañana.",
    stepsRemaining: (n: string) => `Te faltan ${n} pasos para tu premio.`,
    forToday: "Para hoy",
    monthlyPending: "Pendientes del mes",
    yearlyPending: "Pendientes del año",
    emptyToday: "No tienes actividades diarias o semanales para hoy.",
    emptyMonthly: "No tienes submetas mensuales configuradas.",
    emptyYearly: "No tienes submetas anuales configuradas.",
    goConfig: "Configurar en Config",
    yourGoals: "Tus metas 8×8",
    seeAll: "Ver todas",
    quickExpense: "Gasto rápido",
    saveExpense: "Guardar gasto",
    namePlaceholder: "Nombre (ej. Café Starbucks)",
    amountPlaceholder: "Monto",
    category: "Categoría",

    // Finanzas
    monthlySummary: "Resumen del mes",
    incomesLabel: "Ingresos",
    expensesLabel: "Gastos",
    savedLabel: "Ahorrado",
    freeLabel: "Libre",
    accountsAndInvestments: "Cuentas e inversiones",
    perMonthShort: "/mes",
    emptyAccountsFinance:
      "Agrega tus cuentas (Nu, Cetes, GBM) en la pestaña Config.",
    monthlyTxsTitle: (count: number) => `Movimientos del mes (${count})`,
    noTxsThisMonth: "Sin registros este mes.",
    generalCategory: "General",
    registerTxTitle: (typeLabel: string) => `Registrar ${typeLabel}`,
    amountMxnPlaceholder: "Monto (MXN)",

    // Config - General
    configTitle: "Configuración",
    language: "Idioma",
    habitsAndGoals: "Hábitos y Metas",
    finance: "Finanzas",
    dailyStepsGoal: "Meta diaria de pasos",
    save: "Guardar",
    saved: "Guardado",
    cancel: "Cancelar",
    delete: "Eliminar",
    confirmDeleteMsg: (label: string) =>
      `¿Seguro que quieres eliminar "${label}"?`,
    stepsSavedMsg: (n: string) => `Meta diaria de pasos: ${n}`,

    // Config - Metas y Submetas
    goals8x8Title: (count: number) => `Metas 8×8 (${count}/8)`,
    newGoal: "Meta",
    createGoal: "Crea tu primera meta primaria (ej. Ser saludable).",
    hideSubgoals: "Ocultar submetas",
    tapToSeeSubgoals: "Toca para ver / agregar submetas",
    addSubgoal: "Agregar submeta",
    editGoal: "Editar meta",
    newPrimaryGoal: "Nueva meta primaria",
    goalPlaceholder: "Ej. Ser saludable",
    color: "Color",
    saveGoal: "Guardar meta",
    editSubgoal: "Editar submeta",
    newSubgoal: "Nueva submeta",
    subgoalPlaceholder: "Ej. Ir al nutriólogo / Caminar 6,000 pasos",
    frequency: "Frecuencia",
    freqDaily: "Diario",
    freqWeekly: "Semanal",
    freqMonthly: "Mensual",
    freqYearly: "Anual",
    freqMonthlyHint: "Mensual (desde el 1°)",
    freqYearlyHint: "Anual (desde el 1° ene)",
    unitDays: "días",
    unitSessions: "sesiones",
    unitTimes: "veces",
    whichDaysToday: "¿Qué días aparece en Hoy?",
    monthlyInfoNote:
      "Aparecerá en Hoy desde el 1.° de cada mes y se quedará pendiente hasta que la marques.",
    yearlyInfoNote:
      "Aparecerá en Hoy como pendiente durante todo el año hasta que la marques.",
    dateRangeLabel: "Rango de fechas (AAAA-MM-DD)",
    startDatePlaceholder: "Inicio",
    endDatePlaceholder: "Fin",
    autoTargetPreview: "Meta auto-calculada:",
    saveSubgoal: "Guardar submeta",
    subgoalstext: "submeta",
    emptycreatenewgoal:
      "Esta meta aún no tiene submetas. Agrégalas en la pestaña Config.",
    yourgoals: "Tus metas",
    // Config - Finanzas
    accounts: "Cuentas de ahorro",
    account: "Cuenta",
    emptyAccounts:
      "Agrega tus cuentas (ej. Nu 15% con tope de $25,000 o CETES).",
    annualPctLabel: "anual",
    capLabel: "tope",
    editaccount: "Editar cuenta",
    newAccount: "Nueva cuenta de ahorro",
    accountNamePlaceholder: "Nombre (ej. Nu Cajita, CETES, GBM)",
    balancePlaceholder: "Saldo actual (MXN)",
    annualRatePlaceholder: "Tasa anual % (ej. 15)",
    capPlaceholder: "Tope opcional (ej. 25000)",
    categories: "Categorías",
    newCategory: "Nueva categoría",
    categoryPlaceholder: "Ej. Gasolina, Freelance, Viajes",
    typeLabelTitle: "Tipo",
    saveCategory: "Guardar categoría",
    txExpense: "Gasto",
    txIncome: "Ingreso",
    txSaving: "Ahorro",

    //Notification
    notifChannelName: "Recordatorios diarios",
    notifMorningTitle: "Buenos días · Nemi",
    notifMorningPending: (count: number) =>
      `Tienes ${count} ${count === 1 ? "pendiente" : "pendientes"} para hoy.`,
    notifMorningEmpty: "No tienes pendientes para hoy. ¡Buen día!",
    notifEveningTitle: "Revisión de la tarde · Nemi",
    notifEveningPendingCount: (count: number) =>
      `${count} ${count === 1 ? "pendiente" : "pendientes"}`,
    notifEveningStepsLeft: (steps: string) => `${steps} pasos restantes`,
    notifEveningBody: (parts: string) => `Aún te falta: ${parts}.`,
    notifEveningJoiner: " y ",
    notifEveningAllDone: "¡Todo listo hoy! Cumpliste tus metas y pasos.",

    financeTrendsTitle: "Trends Finanzas",
    lastNMonths: (n: number) => (n === 1 ? "Este mes" : `Últimos ${n} meses`),
    expensesByCategory: "Gastos por categoría",
    noExpensesThisPeriod: "Sin gastos registrados en este periodo.",
    periodTotals: "Totales del periodo",
    monthShortLabel: (n: number) => `${n}M`,
  },
  en: {
    // Tabs
    tabToday: "Today",
    tabGoals: "Goals",
    tabFinance: "Finance",
    tabConfig: "Settings",

    // Today
    todayGreeting: "Hello, today's plan",
    stepsTitle: "Daily steps",
    stepsReward: "Goal reached! Coffee unlocked for tomorrow.",
    stepsRemaining: (n: string) => `${n} steps left for your reward.`,
    forToday: "For today",
    monthlyPending: "Monthly pending",
    yearlyPending: "Yearly pending",
    emptyToday: "No daily or weekly tasks scheduled for today.",
    emptyMonthly: "No monthly subgoals configured.",
    emptyYearly: "No yearly subgoals configured.",
    goConfig: "Set up in Settings",
    yourGoals: "Your 8×8 goals",
    seeAll: "See all",
    quickExpense: "Quick expense",
    saveExpense: "Save expense",
    namePlaceholder: "Name (e.g. Starbucks Coffee)",
    amountPlaceholder: "Amount",
    category: "Category",

    // Finance
    monthlySummary: "Monthly summary",
    incomesLabel: "Income",
    expensesLabel: "Expenses",
    savedLabel: "Saved",
    freeLabel: "Available",
    accountsAndInvestments: "Accounts & investments",
    perMonthShort: "/mo",
    emptyAccountsFinance:
      "Add your accounts (Nu, Cetes, GBM) in the Settings tab.",
    monthlyTxsTitle: (count: number) => `Monthly transactions (${count})`,
    noTxsThisMonth: "No records this month.",
    generalCategory: "General",
    registerTxTitle: (typeLabel: string) => `Add ${typeLabel}`,
    amountMxnPlaceholder: "Amount (MXN)",

    // Config - General
    configTitle: "Settings",
    language: "Language",
    habitsAndGoals: "Habits & Goals",
    finance: "Finance",
    dailyStepsGoal: "Daily steps goal",
    save: "Save",
    saved: "Saved",
    cancel: "Cancel",
    delete: "Delete",
    confirmDeleteMsg: (label: string) =>
      `Are you sure you want to delete "${label}"?`,
    stepsSavedMsg: (n: string) => `Daily steps goal: ${n}`,

    // Config - Goals & Subgoals
    goals8x8Title: (count: number) => `8×8 Goals (${count}/8)`,
    newGoal: "Goal",
    createGoal: "Create your first primary goal (e.g. Be healthy).",
    hideSubgoals: "Hide subgoals",
    tapToSeeSubgoals: "Tap to view / add subgoals",
    addSubgoal: "Add subgoal",
    editGoal: "Edit goal",
    newPrimaryGoal: "New primary goal",
    goalPlaceholder: "e.g. Be healthy",
    color: "Color",
    saveGoal: "Save goal",
    editSubgoal: "Edit subgoal",
    newSubgoal: "New subgoal",
    subgoalPlaceholder: "e.g. Nutritionist / Walk 6,000 steps",
    frequency: "Frequency",
    freqDaily: "Daily",
    freqWeekly: "Weekly",
    freqMonthly: "Monthly",
    freqYearly: "Yearly",
    freqMonthlyHint: "Monthly (from the 1st)",
    freqYearlyHint: "Yearly (from Jan 1st)",
    unitDays: "days",
    unitSessions: "sessions",
    unitTimes: "times",
    whichDaysToday: "Which days appear in Today?",
    monthlyInfoNote:
      "Will appear in Today from the 1st of each month and stay pending until checked.",
    yearlyInfoNote:
      "Will appear in Today as pending throughout the year until checked.",
    dateRangeLabel: "Date range (YYYY-MM-DD)",
    startDatePlaceholder: "Start",
    endDatePlaceholder: "End",
    autoTargetPreview: "Auto-calculated target:",
    saveSubgoal: "Save subgoal",
    subgoalstext: "subgoals",
    emptycreatenewgoal: "This goal is empty. Create a subgoal in Config.",
    yourgoals: "Your goals",

    // Config - Finance
    accounts: "Savings accounts",
    account: "Account",
    emptyAccounts: "Add your accounts (e.g. Nu 15% up to $25,000 or CETES).",
    annualPctLabel: "annual",
    capLabel: "cap",
    editaccount: "Edit account",
    newAccount: "New savings account",
    accountNamePlaceholder: "Name (e.g. Nu, CETES, GBM)",
    balancePlaceholder: "Current balance",
    annualRatePlaceholder: "Annual rate % (e.g. 15)",
    capPlaceholder: "Optional cap (e.g. 25000)",
    categories: "Categories",
    newCategory: "New category",
    categoryPlaceholder: "e.g. Gas, Freelance, Travel",
    typeLabelTitle: "Type",
    saveCategory: "Save category",
    txExpense: "Expense",
    txIncome: "Income",
    txSaving: "Saving",

    financeTrendsTitle: "Finance Trends",
    lastNMonths: (n: number) => (n === 1 ? "This month" : `Last ${n} months`),
    expensesByCategory: "Expenses by category",
    noExpensesThisPeriod: "No expenses recorded in this period.",
    periodTotals: "Period totals",
    monthShortLabel: (n: number) => `${n}M`,

    // Notification
    notifChannelName: "Daily reminders",
    notifMorningTitle: "Good morning · Nemi",
    notifMorningPending: (count: number) =>
      `You have ${count} pending ${count === 1 ? "item" : "items"} today.`,
    notifMorningEmpty: "No pending items for today. Have a great day!",
    notifEveningTitle: "Evening check-in · Nemi",
    notifEveningPendingCount: (count: number) =>
      `${count} pending ${count === 1 ? "item" : "items"}`,
    notifEveningStepsLeft: (steps: string) => `${steps} steps left`,
    notifEveningBody: (parts: string) => `Still left today: ${parts}.`,
    notifEveningJoiner: " and ",
    notifEveningAllDone: "All set today! You completed your goals and steps.",
  },
} as const;

interface I18nState {
  lang: Language;
  setLang: (lang: Language) => void;
}

export const useI18nStore = create<I18nState>()(
  persist(
    (set) => ({
      lang: "es",
      setLang: (lang) => set({ lang }),
    }),
    {
      name: "nemi-i18n-storage",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export const useT = () => {
  const lang = useI18nStore((s) => s.lang);
  const setLang = useI18nStore((s) => s.setLang);
  return { t: translations[lang], lang, setLang };
};
