import axios from "axios";
import { useState } from "react";
import { FiArrowLeft, FiCheck, FiLoader, FiSave, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { useUpdateInventoryMutation } from "../hooks/patch/useUpdateInventoryMutation";
import type { Inventory, InventoryUpdateRequest } from "../types/Inventory";

interface InventoryEditFormProps {
  inventory: Inventory;
  onCancel: () => void;
  onSuccess: (quantity: number) => void;
}

function getInputClass(hasError: boolean) {
  return `min-h-11 w-full rounded-lg border bg-surface px-3.5 py-2.5 text-xs text-foreground outline-none transition duration-150 ease-in-out placeholder:text-muted/70 focus:ring-4 disabled:cursor-not-allowed disabled:bg-page sm:min-h-12 sm:py-3 sm:text-sm ${
    hasError
      ? "border-danger focus:border-danger focus:ring-danger/20"
      : "border-border focus:border-brand focus:ring-brand/15"
  }`;
}

export function InventoryEditForm({
  inventory,
  onCancel,
  onSuccess,
}: InventoryEditFormProps) {
  const { updateInventory, updating } = useUpdateInventoryMutation();
  const [pendingUpdate, setPendingUpdate] =
    useState<InventoryUpdateRequest | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<InventoryUpdateRequest>({
    defaultValues: { quantity: inventory.quantity },
  });

  function onSubmit(values: InventoryUpdateRequest) {
    clearErrors("root.server");
    setPendingUpdate({ quantity: values.quantity });
  }

  function confirmUpdate() {
    if (!pendingUpdate) return;

    updateInventory(
      { id: inventory.id, request: pendingUpdate },
      {
        onSuccess: () => onSuccess(pendingUpdate.quantity),
        onError: (error) => {
          const message = axios.isAxiosError(error)
            ? (error.response?.data?.message ?? "Failed to update inventory.")
            : "Failed to update inventory.";

          setError("root.server", { type: "server", message });
          setPendingUpdate(null);
        },
      },
    );
  }

  if (pendingUpdate) {
    return (
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-6 text-muted">
          Save the quantity for{" "}
          <strong className="break-words font-semibold text-foreground">
            {inventory.productName}
          </strong>{" "}
          as {pendingUpdate.quantity}?
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={updating}
            onClick={() => setPendingUpdate(null)}
          >
            <FiArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back
          </button>
          <button
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
            type="button"
            disabled={updating}
            onClick={confirmUpdate}
          >
            {updating ? (
              <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
            ) : (
              <FiCheck aria-hidden="true" className="h-4 w-4" />
            )}
            {updating ? "Saving..." : "Confirm update"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="flex w-full flex-col gap-4 sm:gap-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="flex min-w-0 flex-col gap-2">
        <label
          className="text-xs font-medium text-foreground sm:text-sm"
          htmlFor={`inventory-edit-quantity-${inventory.id}`}
        >
          Quantity
        </label>
        <input
          id={`inventory-edit-quantity-${inventory.id}`}
          aria-invalid={Boolean(errors.quantity)}
          aria-describedby={
            errors.quantity
              ? `inventory-edit-quantity-error-${inventory.id}`
              : undefined
          }
          type="number"
          min={0}
          step={1}
          disabled={updating}
          className={getInputClass(Boolean(errors.quantity))}
          {...register("quantity", {
            valueAsNumber: true,
            required: "Quantity is required",
            min: { value: 0, message: "Quantity cannot be negative" },
            validate: (value) =>
              Number.isInteger(value) || "Quantity must be a whole number",
          })}
        />
        {errors.quantity && (
          <p
            id={`inventory-edit-quantity-error-${inventory.id}`}
            className="text-sm text-danger"
          >
            {errors.quantity.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-xs font-semibold text-on-brand shadow-sm transition duration-150 ease-in-out hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="submit"
          disabled={updating}
        >
          {updating ? (
            <FiLoader aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <FiSave aria-hidden="true" className="h-4 w-4" />
          )}
          {updating ? "Saving..." : "Save"}
        </button>
        <button
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-xs font-semibold text-foreground transition duration-150 ease-in-out hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto sm:text-sm"
          type="button"
          onClick={onCancel}
          disabled={updating}
        >
          <FiX aria-hidden="true" className="h-4 w-4" />
          Cancel
        </button>
      </div>

      {errors.root?.server && (
        <p
          className="rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-3 text-sm text-danger sm:col-span-2"
          role="alert"
        >
          {errors.root.server.message}
        </p>
      )}
    </form>
  );
}
