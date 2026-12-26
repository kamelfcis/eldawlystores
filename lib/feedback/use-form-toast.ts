"use client";

import { useEffect, useRef } from "react";
import type { FormState } from "@/lib/admin/actions";
import { notify } from "@/lib/feedback/notify";
import { useI18n } from "@/components/i18n/locale-provider";
import { localizeAdminError } from "@/lib/i18n/admin-errors";

export function useFormToast(state: FormState, successMessage: string, onSaved?: () => void) {
  const seen = useRef(state);
  const onSavedRef = useRef(onSaved);
  const { locale } = useI18n();

  useEffect(() => {
    onSavedRef.current = onSaved;
  }, [onSaved]);

  useEffect(() => {
    if (seen.current === state) return;
    seen.current = state;

    if (state.error) {
      notify.error(localizeAdminError(state.error, locale));
      return;
    }
    if (state.notice) {
      notify.warning(localizeAdminError(state.notice, locale));
      return;
    }
    if (!state.saved) return;

    notify.success(successMessage);
    onSavedRef.current?.();
  }, [state, successMessage, locale]);
}
