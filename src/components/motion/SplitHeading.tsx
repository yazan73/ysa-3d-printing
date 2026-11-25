import { Fragment, type CSSProperties, type ElementType } from "react";
import { useReveal, cx } from "@/lib/reveal";

type Props = {
  as?: ElementType;
  text: string;
  className?: string;
  /** Extra delay in milliseconds before the first word rises. */
  delay?: number;
  id?: string;
};

/**
 * Masked text rise: each WORD slides up from behind a mask (stagger 40ms).
 *
 * Arabic rule: text is only ever split by word, never by character, because
 * splitting characters breaks the joined letter shapes. The full sentence is
 * also given to screen readers as one label.
 */
export function SplitHeading({ as: Tag = "h2", text, className, delay, id }: Props) {
  const ref = useReveal<HTMLElement>();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <Tag ref={ref} id={id} className={cx("sh", className)} data-reveal="mask" aria-label={text} style={delay != null ? ({ "--delay": `${delay}ms` } as CSSProperties) : undefined}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden="true" style={{ "--i": i } as CSSProperties}>
            <span>{word}</span>
          </span>{" "}
        </Fragment>
      ))}
    </Tag>
  );
}
