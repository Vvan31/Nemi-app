import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { useFinanceStore } from "../store/useFinanceStore";
import { useNemiStore } from "../store/useNemiStore";

export interface NemiBackupPayload {
  app: "Nemi";
  version: 1;
  exportedAt: string;
  nemi: Record<string, any>;
  finance: Record<string, any>;
}

/**
 * Exporta toda la información local de Nemi + Finanzas a un archivo .json
 * y abre el menú nativo para guardarlo o enviarlo.
 */
export async function exportLocalBackup(): Promise<{
  ok: boolean;
  message?: string;
}> {
  const nemiState = useNemiStore.getState() as Record<string, any>;
  const financeState = useFinanceStore.getState() as Record<string, any>;

  // Solo guardamos datos serializables (excluimos funciones del store)
  const pickData = (obj: Record<string, any>) =>
    Object.fromEntries(
      Object.entries(obj).filter(([, value]) => typeof value !== "function"),
    );

  const payload: NemiBackupPayload = {
    app: "Nemi",
    version: 1,
    exportedAt: new Date().toISOString(),
    nemi: pickData(nemiState),
    finance: pickData(financeState),
  };

  const dateStr = new Date().toISOString().slice(0, 10);
  const fileUri = `${FileSystem.cacheDirectory}nemi-backup-${dateStr}.json`;

  await FileSystem.writeAsStringAsync(
    fileUri,
    JSON.stringify(payload, null, 2),
    { encoding: FileSystem.EncodingType.UTF8 },
  );

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    return {
      ok: false,
      message: "Compartir archivos no está disponible en este dispositivo.",
    };
  }

  await Sharing.shareAsync(fileUri, {
    mimeType: "application/json",
    dialogTitle: "Exportar respaldo de Nemi",
    UTI: "public.json",
  });

  return { ok: true };
}

/**
 * Abre el selector de archivos del celular, valida el .json
 * y restaura ambos stores (Nemi y Finanzas).
 */
export async function importLocalBackup(): Promise<{
  ok: boolean;
  cancelled?: boolean;
  message?: string;
}> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "*/*"],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]?.uri) {
    return { ok: false, cancelled: true };
  }

  const fileUri = result.assets[0].uri;
  const raw = await FileSystem.readAsStringAsync(fileUri, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  let parsed: Partial<NemiBackupPayload>;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, message: "El archivo no es un JSON válido." };
  }

  if (parsed.app !== "Nemi" || (!parsed.nemi && !parsed.finance)) {
    return {
      ok: false,
      message: "El archivo no corresponde a un respaldo válido de Nemi.",
    };
  }

  if (parsed.nemi && typeof parsed.nemi === "object") {
    useNemiStore.setState(parsed.nemi);
  }
  if (parsed.finance && typeof parsed.finance === "object") {
    useFinanceStore.setState(parsed.finance);
  }

  return { ok: true, message: "Datos restaurados correctamente." };
}