import { useT } from "@/i18n";
import { cx } from "@/lib/reveal";
import { Icon } from "@/components/ui/Icon";

/** Small "next section" teaser at the bottom of a section: a quiet scroll hook. */
export function NextTeaser({ to, label, className }: { to: string; label: string; className?: string }) {
  const { t } = useT();
  return (
    <div className={cx("shell flex justify-center pb-6 pt-10", className)}>
      <a href={to} className="group inline-flex min-h-[44px] items-center gap-3 text-[0.875rem] text-ink-500 transition-colors duration-sm hover:text-teal-400">
        <span className="h-px w-8 bg-current opacity-50" aria-hidden="true" />
        <span>
          {t("sections.next")}: <span className="text-ink-300 group-hover:text-teal-400">{label}</span>
        </span>
        <Icon name="arrow-down" size={16} className="transition-transform duration-sm ease-luxe group-hover:translate-y-1" />
      </a>
    </div>
  );
}
