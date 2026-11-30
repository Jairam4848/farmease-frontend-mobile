import { type ReactNode, useState } from "react";
import { Keyboard, Text, View } from "react-native";

import { FarmInput } from "@/features/dashboard/components/DashboardUI";
import { getLocalDateKey } from "@/features/dashboard/task-schedule";

import { isFarmDate, type FarmRecordInput } from "../farm-model";
import { FarmAction, farmFlowStyles } from "./FarmFlowUI";
import { FarmChoiceList } from "./FarmRecordViews";

export type RecordFormConfig = {
  kind: FarmRecordInput["kind"];
  titleLabel: string;
  placeholder?: string;
  titleOptions?: readonly { id: string; label: string }[];
  dateLabel?: string;
  notesLabel?: string;
  notesPlaceholder?: string;
  requireNotes?: boolean;
  amount?: {
    label: string;
    placeholder?: string;
    minimum?: number;
    maximum?: number;
    optional?: boolean;
  };
  action?: string;
};

export function FarmRecordEditor({
  config,
  save,
  busy,
  parcelId,
  cropId,
  suggestedTitle = "",
  onSaved,
  children,
}: {
  config: RecordFormConfig;
  save: (input: FarmRecordInput) => Promise<void>;
  busy: boolean;
  parcelId?: string;
  cropId?: string;
  suggestedTitle?: string;
  onSaved: () => void;
  children?: ReactNode;
}) {
  const [title, setTitle] = useState(suggestedTitle);
  const [date, setDate] = useState(getLocalDateKey);
  const [notes, setNotes] = useState("");
  const [rawAmount, setRawAmount] = useState("");
  const [errors, setErrors] = useState<
    Partial<Record<"title" | "date" | "notes" | "amount", string>>
  >({});
  const [saveError, setSaveError] = useState<string | null>(null);

  async function submit() {
    if (busy) return;

    const cleanTitle = title.trim();
    const cleanDate = date.trim();
    const cleanNotes = notes.trim();
    const cleanAmount = rawAmount.trim();
    const amount = cleanAmount ? Number(cleanAmount) : undefined;
    const nextErrors: typeof errors = {};
    if (!cleanTitle)
      nextErrors.title = config.titleOptions
        ? "Choose an option."
        : "Enter a short name.";
    if (!isFarmDate(cleanDate))
      nextErrors.date = "Enter a valid date in YYYY-MM-DD format.";
    if (config.requireNotes && !cleanNotes)
      nextErrors.notes = "Add a short note.";
    const amountConfig = config.amount;
    if (amountConfig && !(amountConfig.optional && amount === undefined)) {
      const min = amountConfig.minimum ?? 0;
      const max = amountConfig.maximum ?? Infinity;
      if (
        amount === undefined ||
        !/^\d+(\.\d{1,2})?$/.test(cleanAmount) ||
        !Number.isFinite(amount) ||
        amount < min ||
        amount > max
      ) {
        nextErrors.amount = Number.isFinite(max)
          ? `Enter a number from ${min} to ${max} with up to two decimal places.`
          : min > 0
            ? "Enter an amount greater than zero with up to two decimal places."
            : "Enter zero or a positive number with up to two decimal places.";
      }
    }

    setErrors(nextErrors);
    setSaveError(null);
    if (Object.keys(nextErrors).length) return;

    try {
      Keyboard.dismiss();
      await save({
        kind: config.kind,
        title: cleanTitle,
        date: cleanDate,
        notes: cleanNotes,
        parcelId,
        cropId,
        amount,
      });
      onSaved();
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Could not save this record. Try again.",
      );
    }
  }

  return (
    <View style={farmFlowStyles.section}>
      {config.titleOptions ? (
        <>
          <FarmChoiceList
            label={config.titleLabel}
            choices={config.titleOptions}
            selected={title}
            onSelect={(nextTitle) => {
              setTitle(nextTitle);
              setErrors((current) => ({ ...current, title: undefined }));
            }}
            disabled={busy}
          />
          {errors.title && (
            <Text accessibilityRole="alert" style={farmFlowStyles.body}>
              {errors.title}
            </Text>
          )}
        </>
      ) : (
        <FarmInput
          label={config.titleLabel}
          placeholder={config.placeholder}
          value={title}
          onChangeText={setTitle}
          error={errors.title}
          editable={!busy}
          maxLength={100}
        />
      )}
      <FarmInput
        label={config.dateLabel ?? "Date (YYYY-MM-DD)"}
        value={date}
        onChangeText={setDate}
        error={errors.date}
        editable={!busy}
        maxLength={10}
      />
      {children}
      {config.amount && (
        <FarmInput
          label={config.amount.label}
          placeholder={config.amount.placeholder}
          value={rawAmount}
          onChangeText={setRawAmount}
          keyboardType="decimal-pad"
          error={errors.amount}
          editable={!busy}
          maxLength={12}
        />
      )}
      <FarmInput
        label={config.notesLabel ?? "Notes (optional)"}
        placeholder={config.notesPlaceholder}
        value={notes}
        onChangeText={setNotes}
        error={errors.notes}
        editable={!busy}
        maxLength={600}
        multiline
      />
      {saveError && (
        <Text accessibilityRole="alert" style={farmFlowStyles.body}>
          {saveError}
        </Text>
      )}
      <FarmAction
        label={busy ? "Saving…" : (config.action ?? "Save record")}
        onPress={submit}
        disabled={busy}
      />
    </View>
  );
}
