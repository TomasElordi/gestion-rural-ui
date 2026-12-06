"use client";

import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/presentation/components/ui/dialog";
import { Button } from "@/shared/presentation/components/ui/button";
import { Label } from "@/shared/presentation/components/ui/label";
import { Input } from "@/shared/presentation/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/presentation/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/presentation/components/ui/popover";
import { Calendar } from "@/shared/presentation/components/ui/calendar";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import type { HerdGroup } from "@/features/herd-groups";
import type { Paddock } from "@/features/paddocks/domain/types";
import type { GrazingEvent } from "../../domain/types";

// ============================================================================
// CONSTANTS
// ============================================================================

const MODAL_CONFIG = {
  title: "Registrar Movimiento",
  herdGroupLabel: "Seleccionar Lote",
  herdGroupPlaceholder: "Seleccione un lote",
  sourcePaddockLabel: "Potrero Actual",
  destinationPaddockLabel: "Destinar a Potrero",
  destinationPaddockPlaceholder: "Seleccione destino",
  dateTimeLabel: "Fecha y Hora del Movimiento",
  noPaddockOption: "Ningún potrero (sin pastoreo)",
  submitButton: "Registrar Movimiento",
  cancelButton: "Cancelar",
  noHerdGroupsMessage: "No hay lotes disponibles",
  noPaddocksMessage: "No hay potreros disponibles",
} as const;

const BUTTON_CONFIG = {
  spacing: "gap-3",
  containerSpacing: "mt-6",
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface MovementRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  herdGroups: HerdGroup[];
  paddocks: Paddock[];
  grazingEvents: GrazingEvent[];
  onSubmit: (data: MovementData) => Promise<void>;
  /** Optional: Preselect destination paddock (useful when opening from map) */
  preselectedPaddockId?: string;
}

export interface MovementData {
  herdGroupId: string;
  sourcePaddockId: string | null;
  destinationPaddockId: string | null;
  movementDateTime: string;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get current date-time in format for datetime-local input (YYYY-MM-DDTHH:mm)
 */
function getCurrentDateTime(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Get current paddock for a herd group based on active grazing events
 */
function getCurrentPaddock(
  herdGroupId: string,
  grazingEvents: GrazingEvent[]
): string | null {
  const activeEvent = grazingEvents.find(
    (event) =>
      event.herdGroupId === herdGroupId &&
      event.status === "active" &&
      event.endAt === null
  );

  return activeEvent?.paddockId ?? null;
}

/**
 * Get paddock name by ID
 */
function getPaddockName(paddockId: string, paddocks: Paddock[]): string {
  const paddock = paddocks.find((p) => p.id === paddockId);
  return paddock?.name ?? "Potrero desconocido";
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function HerdGroupSelector({
  herdGroups,
  selectedId,
  onSelect,
}: {
  herdGroups: HerdGroup[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  if (herdGroups.length === 0) {
    return (
      <p className="text-sm text-foreground-secondary">
        {MODAL_CONFIG.noHerdGroupsMessage}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="herdGroup" className={THEME_CLASSES.label.default}>
        {MODAL_CONFIG.herdGroupLabel}
      </Label>
      <Select value={selectedId} onValueChange={onSelect}>
        <SelectTrigger id="herdGroup">
          <SelectValue placeholder={MODAL_CONFIG.herdGroupPlaceholder} />
        </SelectTrigger>
        <SelectContent>
          {herdGroups.map((herdGroup) => (
            <SelectItem key={herdGroup.id} value={herdGroup.id}>
              {herdGroup.name} ({herdGroup.headCount} cabezas)
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function CurrentPaddockDisplay({
  currentPaddockId,
  paddocks,
}: {
  currentPaddockId: string | null;
  paddocks: Paddock[];
}) {
  return (
    <div className="space-y-2">
      <Label className={THEME_CLASSES.label.default}>
        {MODAL_CONFIG.sourcePaddockLabel}
      </Label>
      <div className="p-3 bg-muted rounded-md border border-input">
        <p className="text-sm text-muted-foreground font-medium">
          {currentPaddockId
            ? getPaddockName(currentPaddockId, paddocks)
            : MODAL_CONFIG.noPaddockOption}
        </p>
      </div>
    </div>
  );
}

function DestinationPaddockSelector({
  paddocks,
  selectedId,
  onSelect,
  currentPaddockId,
  disabled,
}: {
  paddocks: Paddock[];
  selectedId: string;
  onSelect: (id: string) => void;
  currentPaddockId: string | null;
  disabled?: boolean;
}) {
  if (paddocks.length === 0) {
    return (
      <p className="text-sm text-foreground-secondary">
        {MODAL_CONFIG.noPaddocksMessage}
      </p>
    );
  }

  // If disabled and has selected value, show the paddock name
  if (disabled && selectedId) {
    const selectedPaddock = paddocks.find((p) => p.id === selectedId);
    return (
      <div className="space-y-2">
        <Label className={THEME_CLASSES.label.default}>
          {MODAL_CONFIG.destinationPaddockLabel}
        </Label>
        <div className="p-3 bg-muted rounded-md border border-input">
          <p className="text-sm text-muted-foreground font-medium">
            {selectedPaddock?.name} ({selectedPaddock?.areaHa.toFixed(2)} ha)
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label
        htmlFor="destinationPaddock"
        className={THEME_CLASSES.label.default}
      >
        {MODAL_CONFIG.destinationPaddockLabel}
      </Label>
      <Select value={selectedId} onValueChange={onSelect} disabled={disabled}>
        <SelectTrigger id="destinationPaddock">
          <SelectValue
            placeholder={MODAL_CONFIG.destinationPaddockPlaceholder}
          />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">{MODAL_CONFIG.noPaddockOption}</SelectItem>
          {paddocks
            .filter((paddock) => paddock.id !== currentPaddockId)
            .map((paddock) => (
              <SelectItem key={paddock.id} value={paddock.id}>
                {paddock.name} ({paddock.areaHa.toFixed(2)} ha)
              </SelectItem>
            ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function DateTimeInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  // Parse the datetime-local value
  const date = value ? new Date(value) : new Date();
  const timeValue = value ? format(date, "HH:mm") : format(new Date(), "HH:mm");

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (!selectedDate) return;

    // Preserve the current time
    const [hours, minutes] = timeValue.split(":");
    selectedDate.setHours(parseInt(hours), parseInt(minutes));

    // Convert to datetime-local format
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
    const day = String(selectedDate.getDate()).padStart(2, "0");
    const newValue = `${year}-${month}-${day}T${timeValue}`;

    onChange(newValue);
  };

  const handleTimeChange = (newTime: string) => {
    if (!value) return;

    // Update the time part of the datetime
    const datePart = value.split("T")[0];
    onChange(`${datePart}T${newTime}`);
  };

  return (
    <div className="space-y-2">
      <Label className={THEME_CLASSES.label.default}>
        {MODAL_CONFIG.dateTimeLabel}
      </Label>
      <div className="flex gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal",
                !date && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, "PPP", { locale: es }) : "Seleccionar fecha"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              initialFocus
            />
          </PopoverContent>
        </Popover>
        <Input
          type="time"
          value={timeValue}
          onChange={(e) => handleTimeChange(e.target.value)}
          className="w-[120px]"
        />
      </div>
    </div>
  );
}

function ActionButtons({
  onCancel,
  onSubmit,
  isSubmitting,
  isDisabled,
}: {
  onCancel: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  isDisabled: boolean;
}) {
  return (
    <div
      className={cn(
        "flex justify-end",
        BUTTON_CONFIG.spacing,
        BUTTON_CONFIG.containerSpacing
      )}
    >
      <Button
        type="button"
        onClick={onCancel}
        className={THEME_CLASSES.button.secondary}
        disabled={isSubmitting}
      >
        {MODAL_CONFIG.cancelButton}
      </Button>
      <Button
        type="button"
        onClick={onSubmit}
        className={THEME_CLASSES.button.primary}
        disabled={isDisabled || isSubmitting}
      >
        {isSubmitting ? "Registrando..." : MODAL_CONFIG.submitButton}
      </Button>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * MovementRegistrationModal Component
 *
 * Modal for registering herd group movements between paddocks.
 *
 * Handles three movement scenarios:
 * 1. Paddock A → Paddock B: Close event in A, create event in B
 * 2. None → Paddock B: Create event in B
 * 3. Paddock A → None: Close event in A
 *
 * @param isOpen - Whether modal is visible
 * @param onClose - Callback to close modal
 * @param herdGroups - Available herd groups
 * @param paddocks - Available paddocks
 * @param grazingEvents - Current grazing events (to determine current location)
 * @param onSubmit - Callback to handle movement registration
 */
export function MovementRegistrationModal({
  isOpen,
  onClose,
  herdGroups,
  paddocks,
  grazingEvents,
  onSubmit,
  preselectedPaddockId,
}: MovementRegistrationModalProps) {
  const [selectedHerdGroupId, setSelectedHerdGroupId] = useState("");
  const [selectedDestinationId, setSelectedDestinationId] = useState(
    isOpen && preselectedPaddockId ? preselectedPaddockId : ""
  );
  const [movementDateTime, setMovementDateTime] = useState(
    getCurrentDateTime()
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get current paddock for selected herd group
  const currentPaddockId = selectedHerdGroupId
    ? getCurrentPaddock(selectedHerdGroupId, grazingEvents)
    : null;

  // Sync selections with open state (adjusting state during render instead
  // of in effects): preselect the destination when the modal opens and
  // reset everything when it closes.
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [prevPreselectedId, setPrevPreselectedId] = useState(preselectedPaddockId);
  if (isOpen !== prevIsOpen || preselectedPaddockId !== prevPreselectedId) {
    setPrevIsOpen(isOpen);
    setPrevPreselectedId(preselectedPaddockId);

    if (isOpen && preselectedPaddockId) {
      setSelectedDestinationId(preselectedPaddockId);
    } else if (!isOpen && isOpen !== prevIsOpen) {
      setSelectedHerdGroupId("");
      setSelectedDestinationId("");
      setMovementDateTime(getCurrentDateTime());
      setIsSubmitting(false);
    }
  }

  const handleSubmit = async () => {
    if (!selectedHerdGroupId || !selectedDestinationId || !movementDateTime)
      return;

    setIsSubmitting(true);

    try {
      const destinationPaddockId =
        selectedDestinationId === "none" ? null : selectedDestinationId;

      // Convert datetime-local value to ISO string
      const isoDateTime = new Date(movementDateTime).toISOString();

      await onSubmit({
        herdGroupId: selectedHerdGroupId,
        sourcePaddockId: currentPaddockId,
        destinationPaddockId,
        movementDateTime: isoDateTime,
      });

      onClose();
    } catch (error) {
      console.error("Error registering movement:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSubmitDisabled = !selectedHerdGroupId || !selectedDestinationId;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{MODAL_CONFIG.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <HerdGroupSelector
            herdGroups={herdGroups}
            selectedId={selectedHerdGroupId}
            onSelect={setSelectedHerdGroupId}
          />

          <div className="grid grid-cols-2 gap-4">
            <CurrentPaddockDisplay
              currentPaddockId={currentPaddockId}
              paddocks={paddocks}
            />

            <DestinationPaddockSelector
              paddocks={paddocks}
              selectedId={selectedDestinationId}
              onSelect={setSelectedDestinationId}
              currentPaddockId={currentPaddockId}
              disabled={!!preselectedPaddockId}
            />
          </div>

          <DateTimeInput
            value={movementDateTime}
            onChange={setMovementDateTime}
          />

          <ActionButtons
            onCancel={onClose}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            isDisabled={isSubmitDisabled}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
