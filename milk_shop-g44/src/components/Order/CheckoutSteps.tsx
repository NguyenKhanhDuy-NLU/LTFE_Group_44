const STEPS = ["Giỏ hàng", "Thanh toán", "Vận chuyển", "Hoàn tất"];

export default function CheckoutSteps({ current }: { current: number }) {
    return (
        <div className="d-flex align-items-center mb-4">
            {STEPS.map((label, index) => {
                const done = index < current;
                const active = index === current;
                const circleClass = done
                    ? "bg-success text-white"
                    : active
                        ? "bg-primary text-white"
                        : "bg-secondary-subtle text-secondary";
                const isLast = index === STEPS.length - 1;
                return (
                    <div key={label} className={"d-flex align-items-center" + (isLast ? "" : " flex-grow-1")}>
                        <span
                            className={"rounded-circle d-inline-flex align-items-center justify-content-center fw-semibold " + circleClass}
                            style={{ width: 32, height: 32 }}
                        >
                            {done ? <i className="bi bi-check-lg"></i> : index + 1}
                        </span>
                        <span className={"ms-2 small " + (active ? "fw-semibold" : "text-muted")}>{label}</span>
                        {!isLast && <div className={"flex-grow-1 mx-3 border-top " + (done ? "border-success" : "")}></div>}
                    </div>
                );
            })}
        </div>
    );
}