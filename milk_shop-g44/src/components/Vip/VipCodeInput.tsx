import { useState } from "react";
import type { VipCodeCheck } from "../../types";
import { validateVipCode } from "../../services/vipService";

interface VipCodeInputProps {
    userId: string;
    onChange: (result: VipCodeCheck | null) => void;
    disabled?: boolean;
}

export default function VipCodeInput({ userId, onChange, disabled = false }: VipCodeInputProps) {
    const [code, setCode] = useState("");
    const [result, setResult] = useState<VipCodeCheck | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleApply() {
        setLoading(true);
        setError("");
        try {
            const check = await validateVipCode(code, userId);
            if (check.valid) {
                setResult(check);
                onChange(check);
            } else {
                setResult(null);
                onChange(null);
                setError(check.message);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Không thể kiểm tra mã VIP");
        } finally {
            setLoading(false);
        }
    }

    function handleRemove() {
        setResult(null);
        setCode("");
        setError("");
        onChange(null);
    }

    if (result) {
        return (
            <div className="alert alert-success d-flex justify-content-between align-items-center py-2 mb-0">
        <span>
          <i className="bi bi-gem me-2"></i>Đã áp dụng <strong>{result.code}</strong> (giảm {result.discountPercent}%)
        </span>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleRemove} disabled={disabled}>Bỏ mã</button>
            </div>
        );
    }
    return (
        <div>
            <div className="input-group">
                <input
                    type="text"
                    className={"form-control" + (error ? " is-invalid" : "")}
                    placeholder="Nhập mã VIP (VD: VIP-ABC123)"
                    value={code}
                    disabled={disabled}
                    onChange={(e) => { setCode(e.target.value); setError(""); }}
                    onKeyDown={(e) => { if (e.key === "Enter" && code.trim() !== "" && !loading) { e.preventDefault(); void handleApply(); } }}
                />
                <button type="button" className="btn btn-primary" onClick={handleApply} disabled={disabled || loading || code.trim() === ""}>
                    {loading ? "Đang kiểm tra..." : "Áp dụng"}
                </button>
                {error && <div className="invalid-feedback">{error}</div>}
            </div>
        </div>
    );
}
