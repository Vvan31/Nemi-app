import { COLORS } from "@/styles/common";
import { FinStyles as styles } from "@/styles/finanzas";
import DateTimePicker, {
    DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Calendar, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    Alert,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useT } from "../i18n";
import { useFinanceStore } from "../store/useFinanceStore";
import { Transaction, TransactionType } from "../types/finance";

interface Props {
  visible: boolean;
  onClose: () => void;
  defaultType?: TransactionType;
  initialTx?: Transaction | null;
}

const parseLocalDate = (dateStr?: string): Date => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return new Date();
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const formatLocalDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const getTodayISO = () => formatLocalDate(new Date());

export function QuickTransactionModal({
  visible,
  onClose,
  defaultType = "expense",
  initialTx = null,
}: Props) {
  const { categories, accounts, addTransaction, updateTransaction } =
    useFinanceStore();
  const { t } = useT();

  const [type, setType] = useState<TransactionType>(defaultType);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getTodayISO());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [accountId, setAccountId] = useState("");

  useEffect(() => {
    if (!visible) return;
    setShowDatePicker(false);

    if (initialTx) {
      setType(initialTx.type);
      setTitle(initialTx.title);
      setAmount(String(initialTx.amount));
      setDate(initialTx.date.slice(0, 10));
      setCategoryId(initialTx.categoryId);
      setAccountId(initialTx.accountId || "");
    } else {
      setType(defaultType);
      setTitle("");
      setAmount("");
      setDate(getTodayISO());
      const activeCats = categories.filter(
        (c) => c.type === defaultType && c.active,
      );
      setCategoryId(activeCats[0]?.id || "");
      setAccountId(defaultType === "saving" ? accounts[0]?.id || "" : "");
    }
  }, [visible, initialTx, defaultType]);

  const handleDateChange = (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (event.type === "set" && selectedDate) {
      setDate(formatLocalDate(selectedDate));
    }
  };

  const handleSelectType = (newType: TransactionType) => {
    setType(newType);
    const activeCats = categories.filter((c) => c.type === newType && c.active);
    setCategoryId(activeCats[0]?.id || "");
    setAccountId(newType === "saving" ? accounts[0]?.id || "" : "");
  };

  const activeModalCats = categories.filter(
    (c) => c.type === type && c.active,
  );

  const handleSave = () => {
    const num = Math.round((parseFloat(amount) || 0) * 100) / 100;
    if (!title.trim() || isNaN(num) || num <= 0) {
      Alert.alert("Datos incompletos", "Escribe un nombre y un monto válido.");
      return;
    }

    const payload = {
      title: title.trim(),
      amount: num,
      type,
      date,
      categoryId: categoryId || activeModalCats[0]?.id || "sin-categoria",
      accountId: type === "saving" ? accountId || undefined : undefined,
    };

    if (initialTx) {
      updateTransaction(initialTx.id, payload);
    } else {
      addTransaction(payload);
    }

    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        setShowDatePicker(false);
        onClose();
      }}
    >
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.cardHeader}>
            <Text style={styles.sectionTitle}>
              {initialTx
                ? "Editar movimiento"
                : t.registerTxTitle(
                    type === "expense"
                      ? t.txExpense.toLowerCase()
                      : type === "income"
                        ? t.txIncome.toLowerCase()
                        : t.txSaving.toLowerCase(),
                  )}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setShowDatePicker(false);
                onClose();
              }}
              hitSlop={8}
            >
              <X size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Selector de Tipo */}
          <View style={local.typeRow}>
            {(["expense", "income", "saving"] as TransactionType[]).map(
              (itemType) => {
                const active = type === itemType;
                const label =
                  itemType === "expense"
                    ? t.txExpense
                    : itemType === "income"
                      ? t.txIncome
                      : t.txSaving;

                return (
                  <TouchableOpacity
                    key={itemType}
                    onPress={() => handleSelectType(itemType)}
                    style={[
                      local.typePill,
                      active &&
                        (itemType === "expense"
                          ? local.typePillExpense
                          : itemType === "income"
                            ? local.typePillIncome
                            : local.typePillSaving),
                    ]}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        local.typeText,
                        active &&
                          (itemType === "income"
                            ? { color: COLORS.black }
                            : { color: COLORS.white }),
                      ]}
                    >
                      {label}
                    </Text>
                  </TouchableOpacity>
                );
              },
            )}
          </View>

          {/* Nombre */}
          <TextInput
            style={styles.input}
            placeholder={t.namePlaceholder}
            placeholderTextColor={COLORS.placeholder}
            value={title}
            onChangeText={setTitle}
          />

          {/* Monto con centavos */}
          <TextInput
            style={styles.input}
            placeholder={t.amountMxnPlaceholder}
            placeholderTextColor={COLORS.placeholder}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={(text) => {
              const clean = text
                .replace(",", ".")
                .replace(/[^0-9.]/g, "")
                .replace(/(\..*)\./g, "$1");
              setAmount(clean);
            }}
          />

          {/* Fecha con selector nativo tipo calendario */}
          <Text style={styles.label}>Fecha</Text>
          <TouchableOpacity
            style={[
              styles.input,
              {
                flexDirection: "row",
                alignItems: "center",
                columnGap: 8,
              },
            ]}
            activeOpacity={0.8}
            onPress={() => setShowDatePicker((prev) => !prev)}
          >
            <Calendar size={16} color={COLORS.textMuted} />
            <Text style={{ color: COLORS.text, fontSize: 14 }}>{date}</Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={parseLocalDate(date)}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={handleDateChange}
            />
          )}

          {/* Cuenta destino (solo ahorro) */}
          {type === "saving" && accounts.length > 0 && (
            <>
              <Text style={styles.label}>Cuenta destino</Text>
              <View style={styles.catWrap}>
                {accounts.map((a) => {
                  const active = accountId === a.id;
                  return (
                    <TouchableOpacity
                      key={a.id}
                      onPress={() => setAccountId(a.id)}
                      style={[styles.catPill, active && styles.catPillActive]}
                    >
                      <Text
                        style={[styles.catText, active && styles.catTextActive]}
                      >
                        {a.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* Categoría */}
          <Text style={styles.label}>{t.category}</Text>
          <View style={styles.catWrap}>
            {activeModalCats.map((c) => {
              const active = categoryId === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCategoryId(c.id)}
                  style={[styles.catPill, active && styles.catPillActive]}
                >
                  <Text
                    style={[styles.catText, active && styles.catTextActive]}
                  >
                    {c.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSave}>
            <Text style={styles.primaryBtnText}>
              {initialTx ? "Guardar cambios" : t.save}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const local = StyleSheet.create({
  typeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
    marginTop: 4,
  },
  typePill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  typePillExpense: { backgroundColor: "#0B0B0D" },
  typePillIncome: { backgroundColor: "#FFB703" },
  typePillSaving: { backgroundColor: COLORS.heatBlue || "#3B82F6" },
  typeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#374151",
  },
});