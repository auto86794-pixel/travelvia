"use client";
import { useState, useRef } from "react";
const fixes = new Map(
  Object.entries({
    "gmai.com": "gmail.com",
    "gmial.com": "gmail.com",
    "gmal.com": "gmail.com",
    "gmail.con": "gmail.com",
    "gmail.hu": "gmail.com",
    "hotmial.com": "hotmail.com",
    "outlok.com": "outlook.com",
    "freemial.hu": "freemail.hu",
  }),
);
export default function Email() {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const [name, domain] = value.split("@");
  const suggestion = fixes.get(domain?.toLowerCase());
  return (
    <div>
      <label>
        E-mail-cím
        <input
          ref={ref}
          type="email"
          name="email"
          required
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          onChange={(e) => setValue(e.target.value.trim())}
        />
      </label>
      <div aria-live="polite">
        {name && suggestion && (
          <div className="tv-typo" key={value}>
            Erre gondoltál?
            <button
              type="button"
              onClick={() => {
                const input = ref.current!;
                input.value = name + "@" + suggestion;
                setValue(input.value);
                input.focus();
              }}
            >
              {name}@{suggestion}
            </button>
            <label>
              <input type="checkbox" required name="keepEmail" value={value} />{" "}
              Az eredeti címet használom.
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
