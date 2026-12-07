"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoginBubbles } from "@/components/common/Hero";

// Phase 2: OTP is not checked (mock). Phase 4 calls /api/auth/otp/send and /api/auth/otp/verify; no bypass in production.
export default function LoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const onDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, "").slice(-1);
    setOtp(o => o.map((x, k) => (k === i ? d : x)));
    if (d && refs.current[i + 1]) refs.current[i + 1]!.focus();
  };

  return (
    <div className="screen">
      <div className="hero">
        <LoginBubbles />
        <div className="brand">Easy Laundry <b>24</b></div>
        <h1>Clean clothes, picked up and dropped off.</h1>
        <p>Book a nearby laundry in under a minute.</p>
      </div>
      <div className="sheetup">
        {step === "phone" ? <>
          <h2>Log in or sign up</h2>
          <p className="small">We’ll text you a 4-digit code.</p>
          <label className="field"><b>+91</b>
            <input inputMode="numeric" maxLength={10} placeholder="Mobile number" value={phone} autoFocus
              onChange={e => setPhone(e.target.value.replace(/\D/g, ""))} />
          </label>
          <button className="btn" disabled={phone.length < 10} onClick={() => { setOtp(["", "", "", ""]); setStep("otp"); }}>Send code</button>
          <p className="small" style={{ marginTop: 14, textAlign: "center" }}>By continuing you accept our Terms and Privacy Policy.</p>
        </> : <>
          <h2>Enter the code</h2>
          <p className="small">Sent to +91 {phone}. Type any 4 digits in this demo.</p>
          <div className="otp">
            {otp.map((v, i) => (
              <input key={i} ref={el => { refs.current[i] = el; }} inputMode="numeric" maxLength={1} aria-label={`Digit ${i + 1}`}
                autoFocus={i === 0} value={v} onChange={e => onDigit(i, e.target.value)} />
            ))}
          </div>
          <button className="btn" disabled={!otp.every(Boolean)} onClick={() => router.push("/customer/home")}>Verify and continue</button>
          <button className="ghost" onClick={() => setStep("phone")}>Change number</button>
        </>}
      </div>
    </div>
  );
}
