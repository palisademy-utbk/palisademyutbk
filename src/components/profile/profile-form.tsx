"use client";

import { GraduationCap, Loader2, MapPin, UserRound } from "lucide-react";
import { useActionState, useEffect, useRef, useState } from "react";

import { INDONESIAN_PROVINCES } from "@/lib/constants";

/**
 * Formulir profil (Bagian 5 & 10.18 ProfileForm).
 * Dipakai di /setup-profile (lengkap) dan /settings (informasi akademik).
 *
 * Label form, aria-invalid, aria-describedby, dan focus state disediakan
 * untuk memenuhi accessibility (Bagian 10.17).
 */

export interface ProfileFormState {
  error?: string;
  fieldErrors?: {
    full_name?: string;
    school?: string;
    province?: string;
  };
  success?: string;
}

interface ProfileFormProps {
  /** Server action dengan signature (prevState, formData) => state. */
  action: (state: ProfileFormState, formData: FormData) => Promise<ProfileFormState>;
  defaultValues?: {
    fullName?: string;
    school?: string;
    province?: string;
  };
  submitLabel?: string;
  submittingLabel?: string;
  /** Tampilkan field provinsi/sekolah (false bila hanya mengubah nama). */
  variant?: "setup" | "settings";
  showAvatar?: string | null;
  email?: string | null;
}

const initialState: ProfileFormState = {};

export function ProfileForm({
  action,
  defaultValues,
  submitLabel = "Simpan & Mulai Belajar",
  submittingLabel = "Menyimpan...",
  variant = "setup",
  showAvatar = null,
  email = null,
}: ProfileFormProps) {
  const [state, rawFormAction, isPending] = useActionState(action, initialState);

  // useActionState mengembalikan dispatch yang siap dipakai sebagai form action;
  // cast berikut hanya untuk memuaskan tipe `action` pada <form>.
  const formAction = rawFormAction as unknown as (formData: FormData) => void;
  const [provinceValue, setProvinceValue] = useState(defaultValues?.province ?? "");
  const formRef = useRef<HTMLFormElement>(null);

  // Fokus ke field pertama yang error agar ramah keyboard
  useEffect(() => {
    if (!state.fieldErrors) return;
    const firstErrorField = Object.keys(state.fieldErrors)[0];
    if (!firstErrorField) return;
    const element = formRef.current?.querySelector<HTMLElement>(`[name="${firstErrorField}"]`);
    element?.focus();
  }, [state.fieldErrors]);

  const fieldErrors = state.fieldErrors ?? {};

  return (
    <form ref={formRef} action={formAction} noValidate className="d-grid gap-3">
      {state.error ? (
        <div
          className="alert alert-danger py-2 px-3 mb-0"
          role="alert"
          style={{ borderRadius: 12, fontSize: "0.875rem" }}
        >
          {state.error}
        </div>
      ) : null}

      {state.success ? (
        <div
          className="alert alert-success py-2 px-3 mb-0"
          role="status"
          style={{ borderRadius: 12, fontSize: "0.875rem" }}
        >
          {state.success}
        </div>
      ) : null}

      {variant === "settings" && (showAvatar || email) ? (
        <div className="d-flex align-items-center gap-3 pb-1">
          {showAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={showAvatar}
              alt="Foto profil dari akun Google"
              className="pal-avatar"
              style={{ width: 52, height: 52, fontSize: "1rem" }}
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="pal-avatar" style={{ width: 52, height: 52, fontSize: "1rem" }}>
              <UserRound size={22} aria-hidden="true" />
            </span>
          )}
          <div>
            <p className="fw-semibold mb-0">Foto &amp; email berasal dari akun Google</p>
            <p className="small text-muted-pal mb-0">
              {email ?? "-"} · email tidak dapat diubah dari Palisademy
            </p>
          </div>
        </div>
      ) : null}

      {/* Nama Lengkap */}
      <div>
        <label htmlFor="full_name" className="form-label">
          Nama Lengkap <span aria-hidden="true" className="text-danger">*</span>
        </label>
        <div className="position-relative">
          <span
            className="position-absolute d-flex align-items-center text-muted-pal"
            style={{ left: 14, top: 0, bottom: 0, pointerEvents: "none" }}
            aria-hidden="true"
          >
            <UserRound size={17} />
          </span>
          <input
            id="full_name"
            name="full_name"
            type="text"
            className={`form-control ps-5 ${fieldErrors.full_name ? "is-invalid" : ""}`}
            placeholder="Contoh: Budi Santoso"
            defaultValue={defaultValues?.fullName ?? ""}
            required
            minLength={2}
            maxLength={120}
            autoComplete="name"
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.full_name)}
            aria-describedby={fieldErrors.full_name ? "full_name-error" : "full_name-help"}
          />
          <div id="full_name-help" className="form-text">
            Nama ini tampil di sapaan dashboard dan sertifikat progress-mu.
          </div>
          {fieldErrors.full_name ? (
            <div id="full_name-error" className="invalid-feedback d-block">
              {fieldErrors.full_name}
            </div>
          ) : null}
        </div>
      </div>

      {/* Asal Sekolah */}
      <div>
        <label htmlFor="school" className="form-label">
          Asal Sekolah <span aria-hidden="true" className="text-danger">*</span>
        </label>
        <div className="position-relative">
          <span
            className="position-absolute d-flex align-items-center text-muted-pal"
            style={{ left: 14, top: 0, bottom: 0, pointerEvents: "none" }}
            aria-hidden="true"
          >
            <GraduationCap size={17} />
          </span>
          <input
            id="school"
            name="school"
            type="text"
            className={`form-control ps-5 ${fieldErrors.school ? "is-invalid" : ""}`}
            placeholder="Contoh: SMA Negeri 1 Surabaya"
            defaultValue={defaultValues?.school ?? ""}
            required
            minLength={2}
            maxLength={120}
            autoComplete="organization"
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.school)}
            aria-describedby={fieldErrors.school ? "school-error" : undefined}
          />
          {fieldErrors.school ? (
            <div id="school-error" className="invalid-feedback d-block">
              {fieldErrors.school}
            </div>
          ) : null}
        </div>
      </div>

      {/* Provinsi */}
      <div>
        <label htmlFor="province" className="form-label">
          Provinsi <span aria-hidden="true" className="text-danger">*</span>
        </label>
        <div className="position-relative">
          <span
            className="position-absolute d-flex align-items-center text-muted-pal"
            style={{ left: 14, top: 0, bottom: 0, pointerEvents: "none" }}
            aria-hidden="true"
          >
            <MapPin size={17} />
          </span>
          <select
            id="province"
            name="province"
            className={`form-select ps-5 ${fieldErrors.province ? "is-invalid" : ""}`}
            value={provinceValue}
            onChange={(event) => setProvinceValue(event.target.value)}
            required
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.province)}
            aria-describedby={fieldErrors.province ? "province-error" : "province-help"}
          >
            <option value="">Pilih provinsi</option>
            {INDONESIAN_PROVINCES.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
          <div id="province-help" className="form-text">
            38 provinsi Indonesia tersedia pada daftar.
          </div>
          {fieldErrors.province ? (
            <div id="province-error" className="invalid-feedback d-block">
              {fieldErrors.province}
            </div>
          ) : null}
        </div>
      </div>

      <button type="submit" className="btn btn-pal btn-lg mt-1" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 size={17} className="btn-spinner pal-spin" aria-hidden="true" />
            {submittingLabel}
          </>
        ) : (
          submitLabel
        )}
      </button>
    </form>
  );
}
