import { useEffect, useRef } from "react";
import CalendarDays from "lucide-react/icons/calendar-days";
import Globe from "lucide-react/icons/globe";
import House from "lucide-react/icons/house";
import IdCard from "lucide-react/icons/id-card";
import Monitor from "lucide-react/icons/monitor";
import Phone from "lucide-react/icons/phone";
import type { LucideIcon } from "lucide-react";
import { drawExposureNetwork } from "./exposure-network";
import styles from "./scan.module.css";

type ExposureNode = {
  title: string;
  icon: LucideIcon;
  details: readonly string[];
};

const exposures: readonly ExposureNode[] = [
  {
    title: "Identity",
    icon: IdCard,
    details: ["SSN •••-••-0427"],
  },
  {
    title: "Date of birth",
    icon: CalendarDays,
    details: ["07/••/1994"],
  },
  {
    title: "Phone numbers",
    icon: Phone,
    details: ["(740) ***-0147", "(650) ***-0163"],
  },
  {
    title: "Address",
    icon: House,
    details: ["184 •••••• Ave", "Portland, OR", "+ 2 previous addresses"],
  },
  {
    title: "Device & location",
    icon: Monitor,
    details: ["Portland, OR", "Chrome on macOS", "6:00 PM PT"],
  },
  {
    title: "Network details",
    icon: Globe,
    details: ["Example ISP", "IP 203.0.113.42"],
  },
];

export default function ExposureCallouts({ revealed }: { revealed: number }) {
  const network = useRef<HTMLCanvasElement>(null);
  const icons = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const canvas = network.current;
    if (!canvas) return;

    const visibleIcons = icons.current.slice(0, revealed).filter((icon) => icon !== null);
    const draw = () => drawExposureNetwork(canvas, visibleIcons);

    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <div className={styles.exposureLayer}>
      <canvas ref={network} className={styles.network} aria-hidden="true" />
      <ul className={styles.exposures} aria-label="Sample exposures" aria-live="polite">
        {exposures.slice(0, revealed).map(({ title, icon: Icon, details }, index) => (
          <li
            key={title}
            className={styles.exposure}
            data-side={index % 2 === 0 ? "left" : "right"}
            style={{ gridRow: Math.floor(index / 2) + 1 }}
          >
            <span
              className={styles.exposureIcon}
              ref={(icon) => {
                icons.current[index] = icon;
              }}
            >
              <Icon aria-hidden="true" size={22} strokeWidth={1.65} />
            </span>
            <div className={styles.exposureCopy}>
              <h2>{title}</h2>
              <ul className={styles.details}>
                {details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
