export type ContinueKeyKind = 'enter' | 'space';

export interface EnterKeyEventLike {
  key: string;
  defaultPrevented?: boolean;
  isComposing?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  repeat?: boolean;
}

export interface InteractiveTargetInfo {
  tagName: string;
  role?: string | null;
  isContentEditable?: boolean;
  disabled?: boolean;
  hasHref?: boolean;
  matchesAllowSelector?: boolean;
}

export interface EnterActionContext {
  keyKind?: ContinueKeyKind;
  isModalOpen?: boolean;
  isFinished?: boolean;
  hasFeedback: boolean;
  isAnswerReady: boolean;
  isManualTextModifiedAfterPartial?: boolean;
  isTextInputFocused?: boolean;
  isTextInputEnabled?: boolean;
  isTargetIgnored: boolean;
}

export type ResolvedEnterAction = 'check' | 'advance' | 'exit' | 'none';

function hasNoModifiersAndNotComposing(e: EnterKeyEventLike): boolean {
  return (
    !e.defaultPrevented &&
    !e.isComposing &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !e.shiftKey &&
    !e.repeat
  );
}

export function isPlainEnterKey(e: EnterKeyEventLike): boolean {
  return e.key === 'Enter' && hasNoModifiersAndNotComposing(e);
}

export function isPlainSpaceKey(e: EnterKeyEventLike): boolean {
  return (e.key === ' ' || e.key === 'Spacebar') && hasNoModifiersAndNotComposing(e);
}

export function getContinueKeyKind(e: EnterKeyEventLike): ContinueKeyKind | null {
  if (isPlainEnterKey(e)) return 'enter';
  if (isPlainSpaceKey(e)) return 'space';
  return null;
}

export function shouldIgnoreEnterForTargetInfo(
  info: InteractiveTargetInfo | null,
  options?: { allowDisabled?: boolean }
): boolean {
  if (!info) return false;
  if (info.matchesAllowSelector) return false;

  const tag = info.tagName.toUpperCase();
  if (tag === 'BODY' || tag === 'HTML') return false;

  if (info.isContentEditable) return true;

  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'A' && info.hasHref) return true;

  if (tag === 'INPUT') {
    if (options?.allowDisabled && info.disabled) return false;
    return true;
  }

  if (tag === 'BUTTON' || info.role === 'button') {
    if (options?.allowDisabled && info.disabled) return false;
    return true;
  }

  return false;
}

export function resolveEnterAction(ctx: EnterActionContext): ResolvedEnterAction {
  if (ctx.isModalOpen) return 'none';

  // Never intercept Spacebar while the user is typing inside an enabled text input
  if (ctx.keyKind === 'space' && ctx.isTextInputFocused && ctx.isTextInputEnabled !== false) {
    return 'none';
  }

  if (ctx.isFinished) {
    return ctx.isTargetIgnored ? 'none' : 'exit';
  }

  if (ctx.hasFeedback) {
    if (ctx.isManualTextModifiedAfterPartial && ctx.isTextInputFocused && ctx.isAnswerReady) {
      return 'check';
    }
    return ctx.isTargetIgnored ? 'none' : 'advance';
  }

  if (ctx.isAnswerReady && (ctx.isTextInputFocused || !ctx.isTargetIgnored)) {
    return 'check';
  }

  return 'none';
}

export function isModalDialogOpen(): boolean {
  if (typeof document === 'undefined') return false;
  return Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
}

export function shouldIgnoreGlobalEnterTarget(
  target: EventTarget | null,
  options?: { allowSelectors?: string[]; allowDisabled?: boolean }
): boolean {
  if (typeof Element === 'undefined' || !(target instanceof Element)) {
    return false;
  }

  const interactive =
    target.closest('button, a[href], [role="button"], select, textarea, input') ?? target;

  const matchesAllowSelector = Boolean(
    options?.allowSelectors?.some((sel) => {
      try {
        return interactive.matches(sel) || target.matches(sel);
      } catch {
        return false;
      }
    })
  );

  const disabled =
    ((interactive instanceof HTMLButtonElement || interactive instanceof HTMLInputElement) &&
      interactive.disabled) ||
    interactive.getAttribute('aria-disabled') === 'true';

  return shouldIgnoreEnterForTargetInfo(
    {
      tagName: interactive.tagName,
      role: interactive.getAttribute('role'),
      isContentEditable:
        interactive instanceof HTMLElement ? interactive.isContentEditable : false,
      disabled,
      hasHref: interactive instanceof HTMLAnchorElement ? interactive.hasAttribute('href') : false,
      matchesAllowSelector,
    },
    { allowDisabled: options?.allowDisabled }
  );
}
