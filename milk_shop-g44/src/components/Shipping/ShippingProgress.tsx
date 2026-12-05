import { SHIPPING_STEPS, TIMING } from "../../utils/orderFormat";
import "./ShippingProgress.css";

const STEP_ICONS: string[] = ["bi-credit-card", "bi-truck", "bi-box-seam", "bi-house-heart"];

interface ShippingProgressProps {
    elapsedSeconds: number;
}

export default function ShippingProgress({ elapsedSeconds }: ShippingProgressProps) {
    const completed = Math.min(SHIPPING_STEPS.length, 1 + Math.floor(elapsedSeconds / TIMING.stepSeconds));

    return (
        <ol className="ship-track" aria-label="Tiến trình đơn hàng">
            {SHIPPING_STEPS.map((label, index) => {
                const isDone = index < completed;
                const isActive = index === completed;
                const fill = Math.max(0, Math.min(1, (elapsedSeconds - (index - 1) * TIMING.stepSeconds) / TIMING.stepSeconds));
                const state = isDone ? "done" : isActive ? "active" : "pending";
                return (
                    <li
                        key={label}
                        className={"ship-step " + state}
                        data-state={state}
                        aria-current={isActive ? "step" : undefined}
                    >
                        {index > 0 && (
                            <span className="ship-line" aria-hidden="true">
                                <span className="ship-line-fill" style={{ width: (isDone ? 1 : fill) * 100 + "%" }}></span>
                            </span>
                        )}
                        <span className="ship-icon">
                            <i className={"bi " + (isDone ? "bi-check-lg" : STEP_ICONS[index])}></i>
                        </span>
                        <div className="ship-label">{label}</div>
                    </li>
                );
            })}
        </ol>
    );
}
