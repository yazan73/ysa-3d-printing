import type { MouseEvent } from "react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useT } from "@/i18n";
import { spring } from "@/lib/motion";
import { cx } from "@/lib/reveal";
import { getTier } from "@/lib/device";
import { clearList, flyToList, inList, listStore, patchUi, removeListItem, toast, toggleListItem, ui } from "@/lib/stores";
import { inquiryMessage } from "@/lib/whatsapp";
import { findItem } from "@/data";
import type { ListItem } from "@/data/types";
import { btn, CodeBadge } from "@/components/ui/Basics";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { Sheet } from "@/components/ui/Sheet";
import { TLink } from "@/components/ui/TLink";
import { WhatsAppLink } from "@/components/ui/WhatsAppLink";

/**
 * The plus button on every product and custom item: adds it to (or removes it
 * from) the inquiry list, with a small "fly to the list" animation and a toast.
 */
export function AddToList({ item, className, labelled }: { item: ListItem; className?: string; labelled?: boolean }) {
  const { t, tl } = useT();
  const items = listStore.use();
  const on = inList(items, item.code);

  const click = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleListItem(item);
    if (added) {
      const r = e.currentTarget.getBoundingClientRect();
      if (getTier() !== "reduced") flyToList({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      toast(t("list.added"));
    } else {
      toast(t("list.removed"));
    }
  };

  const label = `${on ? t("cta.in_list") : t("cta.add_list")}: ${tl(item.name)}`;
  if (labelled) {
    return (
      <button type="button" onClick={click} aria-pressed={on} className={cx(btn("glass", "sm"), on && "!text-orange-300 !shadow-[inset_0_0_0_1px_rgb(var(--orange-500)/0.5)]", className)} data-testid="add-to-list" data-code={item.code}>
        <Icon name={on ? "check" : "plus"} size={18} />
        {on ? t("cta.in_list") : t("cta.add_list")}
      </button>
    );
  }
  return (
    <button type="button" onClick={click} aria-pressed={on} aria-label={label} title={label} className={cx("icon-btn", className)} data-testid="add-to-list" data-code={item.code}>
      <Icon name={on ? "check" : "plus"} />
    </button>
  );
}

/** The inquiry list: a bottom sheet with every saved item and one send button. */
export function InquirySheet() {
  const { t, tl, lang } = useT();
  const { listOpen } = ui.use();
  const items = listStore.use();
  const close = () => patchUi({ listOpen: false });

  return (
    <Sheet
      open={listOpen}
      onClose={close}
      title={t("list.title")}
      subtitle={t("list.sub")}
      testId="list-sheet"
      footer={
        items.length > 0 ? (
          <div className="grid gap-2">
            <WhatsAppLink kind="list" message={inquiryMessage(items, lang)} block>
              {t("list.send")}
            </WhatsAppLink>
            <button type="button" className="btn btn-ghost btn-sm !text-ink-500" onClick={clearList}>
              {t("list.clear")}
            </button>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center py-12 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-bg-700/60 text-teal-400">
            <Icon name="list" size={28} />
          </span>
          <p className="t-h3 mt-5 text-ink-100">{t("list.empty_t")}</p>
          <p className="mt-2 max-w-[30ch] text-[0.9375rem] text-ink-500">{t("list.empty_d")}</p>
          <TLink to="/printers" className={btn("glass", "sm", "mt-6")} onClick={close}>
            {t("list.browse")}
          </TLink>
        </div>
      ) : (
        <ul className="grid gap-2.5">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const found = findItem(item.code);
              return (
                <m.li key={item.code} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={spring.ui} className="flex items-center gap-3 rounded-2xl bg-bg-900/70 p-2.5 shadow-[inset_0_0_0_1px_var(--line)]" data-testid="list-item">
                  <span className={cx("grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl", found?.img?.kind === "product" ? "stage !rounded-xl" : "bg-bg-950")}>
                    {found?.img ? <Picture img={found.img} sizes="64px" fit={found.img.kind === "product" ? "contain" : "cover"} className="h-full w-full" decorative /> : found?.hex ? <span className="h-9 w-9 rounded-full" style={{ background: found.hex }} /> : <Icon name="cube" className="text-teal-400" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.9375rem] font-medium text-ink-100">
                      <bdi>{tl(item.name)}</bdi>
                    </span>
                    <CodeBadge code={item.code} className="mt-1.5" />
                  </span>
                  <button type="button" className="icon-btn shrink-0 !bg-transparent !shadow-none" onClick={() => removeListItem(item.code)} aria-label={t("list.remove_item", { name: tl(item.name) })}>
                    <Icon name="trash" size={18} />
                  </button>
                </m.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </Sheet>
  );
}
