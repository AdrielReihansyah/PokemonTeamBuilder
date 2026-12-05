"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import ConfirmModal from "@/components/team/ConfirmModal";
import { PRIMARY_BUTTON } from "@/lib/buttonStyles";
import { createTeamApi } from "@/lib/teamApi";

const FIELD_CLASS =
  "mt-1.5 w-full rounded-lg border border-stone-900/10 bg-white/90 px-3 py-2 text-sm text-stone-900 transition-colors placeholder:text-stone-400 hover:border-stone-900/20 focus:border-dex-500 focus:outline-none";

export default function CreateTeamForm({ nextTeamNumber, onCreated, onError }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      // Let the API return its standard 400 validation error when name is empty.
      submitCreate();
      return;
    }
    setIsConfirmOpen(true);
  }

  async function submitCreate() {
    setIsSubmitting(true);
    try {
      const created = await createTeamApi({ name, description });
      setName("");
      setDescription("");
      setIsConfirmOpen(false);
      onCreated(created);
    } catch (error) {
      setIsConfirmOpen(false);
      onError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="glass-panel flex flex-col gap-4 border-stone-900/10 bg-white/85 p-5 shadow-[0_2px_0_rgb(28_25_23/0.05),0_18px_36px_-20px_rgb(28_25_23/0.18),inset_0_1px_0_rgb(255_255_255/0.9)] sm:p-6"
      >
        <div>
          <h2 className="font-medium text-stone-900">Tambahkan tim</h2>
          <p className="mt-1 text-xs text-stone-500">
            Kapasitas ideal 1 tim adalah maksimal 6 Pokémon agar kombinasi peran dan tipe seimbang.
          </p>
        </div>

        <label className="text-sm text-stone-700">
          Nama tim
          <input
            name="name"
            maxLength={40}
            placeholder={`Tim ${nextTeamNumber}`}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={FIELD_CLASS}
          />
        </label>

        <label className="text-sm text-stone-700">
          Catatan strategi <span className="text-stone-500">(opsional)</span>
          <textarea
            name="description"
            rows={3}
            maxLength={160}
            placeholder="Fokus serangan cepat atau pertahanan"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className={`${FIELD_CLASS} resize-none`}
          />
        </label>

        <button type="submit" disabled={isSubmitting} className={PRIMARY_BUTTON}>
          <Plus className="size-4" strokeWidth={2} />
          Tambahkan tim
        </button>
      </form>

      <ConfirmModal
        isOpen={isConfirmOpen}
        title={`Buat tim "${name.trim()}"?`}
        description={
          description.trim()
            ? `Tim "${name.trim()}" dengan catatan "${description.trim()}" akan dibuat (kapasitas ideal 6 Pokémon).`
            : `Tim "${name.trim()}" akan dibuat dengan kapasitas ideal maksimal 6 Pokémon.`
        }
        confirmLabel="Ya, Buat Tim"
        isBusy={isSubmitting}
        onConfirm={submitCreate}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}
