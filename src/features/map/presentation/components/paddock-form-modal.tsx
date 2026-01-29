"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/presentation/components/ui/dialog";
import { Button } from "@/shared/presentation/components/ui/button";
import { Input } from "@/shared/presentation/components/ui/input";
import { Label } from "@/shared/presentation/components/ui/label";
import { THEME_CLASSES } from "@/shared/utils/theme";
import { cn } from "@/shared/utils/cn";
import type { GeoJSONPolygon } from "../../domain/types";

// ============================================================================
// TYPES
// ============================================================================

export interface PaddockFormData {
  name: string;
  description: string;
  geometry: GeoJSONPolygon;
}

interface PaddockFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: PaddockFormData) => Promise<void>;
  geometry: GeoJSONPolygon | null;
  areaHa?: number;
  initialData?: {
    name?: string;
    description?: string;
  };
  mode?: "create" | "edit";
}

// ============================================================================
// CONSTANTS
// ============================================================================

const INPUT_CONFIG = {
  height: "h-12",
  padding: "px-4",
} as const;

const TEXTAREA_CONFIG = {
  minHeight: "min-h-24",
  padding: "p-3",
} as const;

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * PaddockFormModal Component
 *
 * Modal dialog for creating or editing paddock information.
 * Displays a form with name and description fields.
 * Shows calculated area if provided.
 *
 * @param open - Whether the modal is open
 * @param onClose - Callback when modal is closed
 * @param onSubmit - Callback when form is submitted
 * @param geometry - GeoJSON polygon geometry
 * @param areaHa - Calculated area in hectares (optional)
 * @param initialData - Initial form values for editing
 * @param mode - Form mode (create or edit)
 */
export function PaddockFormModal({
  open,
  onClose,
  onSubmit,
  geometry,
  areaHa,
  initialData,
  mode = "create",
}: PaddockFormModalProps) {
  const [name, setName] = useState(initialData?.name || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update form fields when initialData changes (e.g., when switching from create to edit mode)
  useEffect(() => {
    if (open) {
      setName(initialData?.name || "");
      setDescription(initialData?.description || "");
      setError(null);
    }
  }, [open, initialData?.name, initialData?.description]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!geometry) {
      setError("No geometry provided");
      return;
    }

    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || "",
        geometry,
      });

      // Reset form
      setName("");
      setDescription("");
      setError(null);

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save paddock");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setName(initialData?.name || "");
      setDescription(initialData?.description || "");
      setError(null);
      onClose();
    }
  };

  const title = mode === "create" ? "Create New Paddock" : "Edit Paddock";
  const submitLabel = mode === "create" ? "Create Paddock" : "Save Changes";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Enter the details for the new paddock. The geometry has been captured from the map."
              : "Update the paddock information below."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Area display (if available) */}
          {areaHa !== undefined && (
            <div className="rounded-lg bg-background-secondary p-3">
              <p className="text-sm text-foreground-secondary">
                <span className="font-semibold">Area:</span>{" "}
                {areaHa.toFixed(2)} hectares
              </p>
            </div>
          )}

          {/* Name field */}
          <div className="space-y-2">
            <Label htmlFor="paddock-name" className={THEME_CLASSES.label.default}>
              Name <span className="text-error">*</span>
            </Label>
            <Input
              id="paddock-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Potrero Norte"
              className={cn(INPUT_CONFIG.height, INPUT_CONFIG.padding)}
              required
              disabled={isSubmitting}
              aria-required="true"
              autoComplete="off"
              maxLength={100}
            />
          </div>

          {/* Description field */}
          <div className="space-y-2">
            <Label htmlFor="paddock-description" className={THEME_CLASSES.label.default}>
              Description
            </Label>
            <textarea
              id="paddock-description"
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Frente al camino principal"
              className={cn(
                TEXTAREA_CONFIG.minHeight,
                TEXTAREA_CONFIG.padding,
                "w-full rounded-md border border-border bg-background",
                "text-foreground placeholder:text-foreground-tertiary",
                "focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-primary/20",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "resize-y"
              )}
              disabled={isSubmitting}
              maxLength={500}
              rows={3}
            />
            <p className="text-xs text-foreground-tertiary">
              {description.length}/500 characters
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className={THEME_CLASSES.message.error} role="alert">
              {error}
            </div>
          )}

          {/* Footer buttons */}
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className={cn(
                THEME_CLASSES.button.secondary,
                THEME_CLASSES.button.sizes.md
              )}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className={cn(
                THEME_CLASSES.button.primary,
                THEME_CLASSES.button.sizes.md
              )}
            >
              {isSubmitting ? "Saving..." : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
